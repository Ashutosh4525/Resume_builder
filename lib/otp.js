import crypto from "crypto";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function getPepper() {
  return process.env.OTP_PEPPER || process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "";
}

export function generateNumericOtp(length = 6) {
  const digits = Math.max(4, Math.min(10, Number(length) || 6));
  const min = 10 ** (digits - 1);
  const max = 10 ** digits - 1;
  return String(crypto.randomInt(min, max + 1));
}

export function hashOtp({ purpose, userId, otp }) {
  const pepper = getPepper();
  if (!pepper) throw new Error("OTP pepper missing (set OTP_PEPPER, JWT_SECRET, or NEXTAUTH_SECRET)");
  return sha256(`${pepper}:${purpose}:${userId}:${String(otp || "").trim()}`);
}

export function timingSafeEqualHex(a, b) {
  const aHex = String(a || "");
  const bHex = String(b || "");
  if (aHex.length !== bHex.length) return false;
  try {
    const bufA = Buffer.from(aHex, "hex");
    const bufB = Buffer.from(bHex, "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

