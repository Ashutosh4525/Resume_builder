function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function getEmailProvider() {
  const explicit = (process.env.EMAIL_PROVIDER || "").toLowerCase().trim();
  if (explicit) return explicit;
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.SENDGRID_API_KEY) return "sendgrid";
  return "";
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

async function sendEmailViaResend({ apiKey, from, to, subject, text, html }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text, html }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend failed: ${res.status} ${body}`.trim());
  }
}

async function sendEmailViaSendgrid({ apiKey, from, to, subject, text, html }) {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [
        { type: "text/plain", value: text },
        { type: "text/html", value: html },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`SendGrid failed: ${res.status} ${body}`.trim());
  }
}

async function sendProviderEmail({ req, to, subject, text, html }) {
  const provider = getEmailProvider();
  if (!provider) {
    throw new Error("No email provider configured (set RESEND_API_KEY or SENDGRID_API_KEY)");
  }

  const from = requireEnv("EMAIL_FROM");
  // Keep a consistent requirement for host config, even for OTP emails.
  // (This also catches misconfigured deployments early.)
  const baseUrl = baseUrlFromRequest(req);
  if (!baseUrl) throw new Error("APP_URL missing and request host unavailable");

  if (provider === "resend") {
    const apiKey = requireEnv("RESEND_API_KEY");
    await sendEmailViaResend({ apiKey, from, to, subject, text, html });
    return;
  }

  if (provider === "sendgrid") {
    const apiKey = requireEnv("SENDGRID_API_KEY");
    await sendEmailViaSendgrid({ apiKey, from, to, subject, text, html });
    return;
  }

  throw new Error(`Unsupported EMAIL_PROVIDER: ${provider}`);
}

export async function sendPasswordResetEmail({ req, to, token }) {
  const baseUrl = baseUrlFromRequest(req);
  if (!baseUrl) throw new Error("APP_URL missing and request host unavailable");

  const resetUrl = `${baseUrl}/reset?token=${encodeURIComponent(token)}`;
  const subject = "Reset your password";

  const text = `Use this link to reset your password (valid for 30 minutes):\n\n${resetUrl}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
      <h2 style="margin:0 0 12px;">Reset your password</h2>
      <p style="margin:0 0 12px;">Click the link below to set a new password. This link is valid for 30 minutes.</p>
      <p style="margin:0 0 12px;"><a href="${resetUrl}">${resetUrl}</a></p>
      <p style="margin:0;color:#64748b;">If you didn't request this, you can ignore this email.</p>
    </div>
  `.trim();

  await sendProviderEmail({ req, to, subject, text, html });
}

export async function sendPasswordResetOtpEmail({ req, to, otp }) {
  const subject = "Your password reset code";
  const code = String(otp || "").trim();

  const text = `Use this code to reset your password:\n\n${code}\n\nThis code expires soon. If you didn't request this, you can ignore this email.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
      <h2 style="margin:0 0 12px;">Password reset code</h2>
      <p style="margin:0 0 12px;">Enter the code below to reset your password:</p>
      <p style="margin:0 0 12px;font-size:20px;letter-spacing:0.2em;"><strong>${code}</strong></p>
      <p style="margin:0;color:#64748b;">If you didn't request this, you can ignore this email.</p>
    </div>
  `.trim();

  await sendProviderEmail({ req, to, subject, text, html });
}
