export const runtime = "nodejs";

import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { sendPasswordResetEmail, sendPasswordResetOtpEmail } from "@/lib/email";
import { assertCsrf } from "@/lib/csrf";
import { generateNumericOtp, hashOtp } from "@/lib/otp";
import { sendOtpSmtpEmail } from "@/lib/mailer";

function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req) {
  try {
    await assertCsrf(req);
    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();

    if (!isEmail(email)) {
      return Response.json({ success: false, error: "Enter a valid email." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email }).select("_id provider passwordResetOtpLastSentAt");
    // Always return success (avoid account enumeration).
    if (!user) {
      return Response.json({ success: true, data: { ok: true } });
    }

    const enableLinkReset = String(process.env.ENABLE_LINK_PASSWORD_RESET || "").toLowerCase() === "true";

    // Basic cooldown (avoid spamming).
    const lastSentAt = user.passwordResetOtpLastSentAt ? new Date(user.passwordResetOtpLastSentAt).getTime() : 0;
    if (lastSentAt && Date.now() - lastSentAt < 30 * 1000) {
      return Response.json({ success: true, data: { ok: true } });
    }

    if (enableLinkReset) {
      // Learning mode: link-based reset (token valid for 30 minutes).
      const rawToken = crypto.randomBytes(32).toString("base64url");
      const tokenHash = sha256(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: expiresAt,
          },
        }
      );

      try {
        await sendPasswordResetEmail({ req, to: email, token: rawToken });
      } catch (err) {
        console.error("RESET EMAIL FAILED:", err);
      }

      return Response.json({ success: true, data: { ok: true } });
    }

    // Default: OTP-based reset (expires in 10 minutes).
    const otp = generateNumericOtp(6);
    const otpHash = hashOtp({ purpose: "password_reset", userId: user._id.toString(), otp });
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetOtpHash: otpHash,
          passwordResetOtpExpiresAt: otpExpiresAt,
          passwordResetOtpLastSentAt: new Date(),
          passwordResetOtpAttempts: 0,
        },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
      }
    );

    const canProviderEmail = Boolean(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY);
    const canSmtpEmail = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

    try {
      if (canProviderEmail) {
        await sendPasswordResetOtpEmail({ req, to: email, otp });
      } else if (canSmtpEmail) {
        await sendOtpSmtpEmail({
          to: email,
          subject: "Password reset code",
          otp,
          leadText: "Use this code to reset your password",
        });
      } else {
        // Dev/no-email fallback: don't return OTP to client; only log server-side.
        console.warn("PASSWORD RESET OTP (no email configured):", email, otp);
      }
    } catch (err) {
      console.error("RESET OTP EMAIL FAILED:", err);
    }

    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
