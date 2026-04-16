function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function loadNodemailer() {
  try {
    const mod = await import("nodemailer");
    return mod?.default || mod;
  } catch (error) {
    const message = error?.message || String(error);
    throw new Error(`Nodemailer not available. Install it with \`npm i nodemailer\`. (${message})`);
  }
}

export async function sendSmtpEmail({ to, subject, text, html }) {
  const host = requireEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT || 587);
  const user = requireEnv("SMTP_USER");
  const pass = requireEnv("SMTP_PASS");
  const from = process.env.SMTP_FROM || process.env.EMAIL_FROM;
  if (!from) throw new Error("SMTP_FROM or EMAIL_FROM is required");

  const nodemailer = await loadNodemailer();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
}

export async function sendOtpSmtpEmail({ to, subject, otp, leadText }) {
  const code = String(otp || "").trim();
  const text = `${leadText || "Your one-time code is"}:\n\n${code}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
      <h2 style="margin:0 0 12px;">${subject}</h2>
      <p style="margin:0 0 12px;">${leadText || "Enter the code below"}:</p>
      <p style="margin:0 0 12px;font-size:20px;letter-spacing:0.2em;"><strong>${code}</strong></p>
      <p style="margin:0;color:#64748b;">If you didn't request this, you can ignore this email.</p>
    </div>
  `.trim();

  await sendSmtpEmail({ to, subject, text, html });
}
