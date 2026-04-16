import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { sendOtpSmtpEmail, sendSmtpEmail } from "@/lib/mailer";
import { generateNumericOtp, hashOtp, timingSafeEqualHex } from "@/lib/otp";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function baseUrlFromRequest(req) {
  const env = (process.env.APP_URL || "").trim();
  if (env) return env.replace(/\/+$/, "");

  const forwardedProto = req?.headers?.get?.("x-forwarded-proto");
  const proto = forwardedProto || "http";
  const host = req?.headers?.get?.("x-forwarded-host") || req?.headers?.get?.("host");
  if (!host) return "";
  return `${proto}://${host}`.replace(/\/+$/, "");
}

export async function issueEmailVerification(userId, req) {
  await connectDB();

  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  const user = await User.findById(userId).select("_id email emailVerifiedAt");
  if (!user) throw new Error("User not found");
  if (!user.email) throw new Error("User email missing");
  if (user.emailVerifiedAt) return { ok: true };

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: expiresAt,
      },
    }
  );

  const baseUrl = baseUrlFromRequest(req);
  if (!baseUrl) throw new Error("APP_URL missing and request host unavailable");
  const verifyUrl = `${baseUrl}/api/auth/verify/confirm?token=${encodeURIComponent(rawToken)}`;

  const subject = "Verify your email";
  const text = `Verify your email address by opening this link:\n\n${verifyUrl}\n\nThis link expires in 24 hours.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
      <h2 style="margin:0 0 12px;">Verify your email</h2>
      <p style="margin:0 0 12px;">Click the link below to verify your email address. This link expires in 24 hours.</p>
      <p style="margin:0 0 12px;"><a href="${verifyUrl}">${verifyUrl}</a></p>
    </div>
  `.trim();

  await sendSmtpEmail({ to: user.email, subject, text, html });
  return { ok: true };
}

export async function confirmEmailVerification(rawToken) {
  const token = (rawToken || "").trim();
  if (!token) throw new Error("Missing token");

  await connectDB();
  const tokenHash = sha256(token);

  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() },
  }).select("_id email emailVerifiedAt");

  if (!user) throw new Error("Verification link is invalid or expired.");

  await User.updateOne(
    { _id: user._id },
    {
      $set: { emailVerifiedAt: new Date() },
      $unset: { emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 },
    }
  );

  return { ok: true };
}

export async function issueEmailVerificationOtp(userId) {
  await connectDB();

  const user = await User.findById(userId).select("_id email emailVerifiedAt emailVerificationOtpLastSentAt");
  if (!user) throw new Error("User not found");
  if (!user.email) throw new Error("User email missing");
  if (user.emailVerifiedAt) return { ok: true };

  const lastSentAt = user.emailVerificationOtpLastSentAt ? new Date(user.emailVerificationOtpLastSentAt).getTime() : 0;
  if (lastSentAt && Date.now() - lastSentAt < 30 * 1000) {
    return { ok: true };
  }

  const otp = generateNumericOtp(6);
  const otpHash = hashOtp({ purpose: "email_verify", userId: user._id.toString(), otp });
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        emailVerificationOtpHash: otpHash,
        emailVerificationOtpExpiresAt: expiresAt,
        emailVerificationOtpLastSentAt: new Date(),
        emailVerificationOtpAttempts: 0,
      },
      $unset: { emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 },
    }
  );

  const canSmtpEmail = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

  if (canSmtpEmail) {
    await sendOtpSmtpEmail({
      to: user.email,
      subject: "Email verification code",
      otp,
      leadText: "Use this code to verify your email",
    });
  } else {
    console.warn("EMAIL VERIFICATION OTP (no SMTP configured):", user.email, otp);
  }

  return { ok: true };
}

export async function confirmEmailVerificationOtp({ userId, otp }) {
  const code = String(otp || "").trim();
  if (!code) throw new Error("Missing code");

  await connectDB();

  const user = await User.findById(userId).select(
    "_id emailVerifiedAt emailVerificationOtpHash emailVerificationOtpExpiresAt emailVerificationOtpAttempts"
  );

  if (!user) throw new Error("User not found");
  if (user.emailVerifiedAt) return { ok: true };
  if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpiresAt) {
    throw new Error("Code is invalid or expired.");
  }

  const expiresAt = new Date(user.emailVerificationOtpExpiresAt).getTime();
  if (!expiresAt || expiresAt < Date.now()) {
    await User.updateOne(
      { _id: user._id },
      { $unset: { emailVerificationOtpHash: 1, emailVerificationOtpExpiresAt: 1 }, $set: { emailVerificationOtpAttempts: 0 } }
    );
    throw new Error("Code is invalid or expired.");
  }

  const expected = user.emailVerificationOtpHash;
  const actual = hashOtp({ purpose: "email_verify", userId: user._id.toString(), otp: code });
  const ok = timingSafeEqualHex(expected, actual);

  if (!ok) {
    const nextAttempts = Number(user.emailVerificationOtpAttempts || 0) + 1;
    const update =
      nextAttempts >= 5
        ? { $unset: { emailVerificationOtpHash: 1, emailVerificationOtpExpiresAt: 1 }, $set: { emailVerificationOtpAttempts: 0 } }
        : { $set: { emailVerificationOtpAttempts: nextAttempts } };
    await User.updateOne({ _id: user._id }, update);
    throw new Error("Code is invalid or expired.");
  }

  await User.updateOne(
    { _id: user._id },
    {
      $set: { emailVerifiedAt: new Date(), emailVerificationOtpAttempts: 0 },
      $unset: { emailVerificationOtpHash: 1, emailVerificationOtpExpiresAt: 1, emailVerificationOtpLastSentAt: 1 },
    }
  );

  return { ok: true };
}
