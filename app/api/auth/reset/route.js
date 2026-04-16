export const runtime = "nodejs";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { assertCsrf } from "@/lib/csrf";
import { hashOtp, timingSafeEqualHex } from "@/lib/otp";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req) {
  try {
    await assertCsrf(req);
    const body = await req.json();
    const enableLinkReset = String(process.env.ENABLE_LINK_PASSWORD_RESET || "").toLowerCase() === "true";
    const token = (body.token || "").trim();
    const email = (body.email || "").toLowerCase().trim();
    const otp = (body.otp || "").trim();
    const newPassword = body.password || "";

    if (newPassword.length < 8) {
      return Response.json({ success: false, error: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectDB();

    let user = null;

    if (enableLinkReset) {
      if (!token) {
        return Response.json({ success: false, error: "Missing reset token." }, { status: 400 });
      }

      const tokenHash = sha256(token);
      user = await User.findOne({
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      }).select("_id email");

      if (!user) {
        return Response.json({ success: false, error: "Reset link is invalid or expired." }, { status: 400 });
      }
    } else {
      if (!email) {
        return Response.json({ success: false, error: "Email is required." }, { status: 400 });
      }
      if (!otp) {
        return Response.json({ success: false, error: "OTP is required." }, { status: 400 });
      }

      user = await User.findOne({ email }).select(
        "_id email passwordResetOtpHash passwordResetOtpExpiresAt passwordResetOtpAttempts"
      );

      // Avoid account enumeration: generic error.
      if (!user?.passwordResetOtpHash || !user?.passwordResetOtpExpiresAt) {
        return Response.json({ success: false, error: "OTP is invalid or expired." }, { status: 400 });
      }

      const expiresAt = new Date(user.passwordResetOtpExpiresAt).getTime();
      if (!expiresAt || expiresAt < Date.now()) {
        await User.updateOne(
          { _id: user._id },
          { $unset: { passwordResetOtpHash: 1, passwordResetOtpExpiresAt: 1 }, $set: { passwordResetOtpAttempts: 0 } }
        );
        return Response.json({ success: false, error: "OTP is invalid or expired." }, { status: 400 });
      }

      const expected = user.passwordResetOtpHash;
      const actual = hashOtp({ purpose: "password_reset", userId: user._id.toString(), otp });
      const ok = timingSafeEqualHex(expected, actual);

      if (!ok) {
        const nextAttempts = Number(user.passwordResetOtpAttempts || 0) + 1;
        const update =
          nextAttempts >= 5
            ? { $unset: { passwordResetOtpHash: 1, passwordResetOtpExpiresAt: 1 }, $set: { passwordResetOtpAttempts: 0 } }
            : { $set: { passwordResetOtpAttempts: nextAttempts } };
        await User.updateOne({ _id: user._id }, update);
        return Response.json({ success: false, error: "OTP is invalid or expired." }, { status: 400 });
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await User.updateOne(
      { _id: user._id },
      {
        $set: { passwordHash, refreshTokens: [], passwordResetOtpAttempts: 0 },
        $unset: {
          passwordResetTokenHash: 1,
          passwordResetExpiresAt: 1,
          passwordResetOtpHash: 1,
          passwordResetOtpExpiresAt: 1,
          passwordResetOtpLastSentAt: 1,
        },
      }
    );

    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
