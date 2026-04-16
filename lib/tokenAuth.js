import crypto from "crypto";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";

const ACCESS_TTL_SECONDS = 15 * 60; // 15m
const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60; // 30d

const ACCESS_COOKIE = "rb_access";
const REFRESH_COOKIE = "rb_refresh";

function getJwtSecret() {
  return process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
}

export function signAccessToken({ userId, email }) {
  const secret = getJwtSecret();
  if (!secret) throw new Error("JWT secret missing (set JWT_SECRET or NEXTAUTH_SECRET)");

  return jwt.sign(
    { sub: userId, email },
    secret,
    { expiresIn: ACCESS_TTL_SECONDS }
  );
}

export function verifyAccessToken(token) {
  const secret = getJwtSecret();
  if (!secret) throw new Error("JWT secret missing (set JWT_SECRET or NEXTAUTH_SECRET)");
  return jwt.verify(token, secret);
}

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function randomToken(bytes = 48) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function cookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TTL_SECONDS,
  };
}

function accessCookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TTL_SECONDS,
  };
}

export async function issueRefreshTokenForUser(userId) {
  await connectDB();
  const raw = randomToken();
  const tokenHash = sha256(raw);

  const expiresAt = new Date(Date.now() + REFRESH_TTL_SECONDS * 1000);

  await User.updateOne(
    { _id: userId },
    {
      $push: {
        refreshTokens: {
          tokenHash,
          createdAt: new Date(),
          expiresAt,
          revokedAt: null,
        },
      },
    }
  );

  const store = await cookies();
  store.set(REFRESH_COOKIE, raw, cookieOptions());
  return { raw, tokenHash, expiresAt };
}

export async function setAccessCookie(accessToken) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, accessCookieOptions());
}

export async function clearAccessCookie() {
  const store = await cookies();
  store.set(ACCESS_COOKIE, "", { ...accessCookieOptions(), maxAge: 0 });
}

export async function readAccessCookie() {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value || null;
}

export async function rotateRefreshToken(userId, rawRefreshToken) {
  await connectDB();
  const tokenHash = sha256(rawRefreshToken);

  const user = await User.findById(userId).select("_id email refreshTokens");
  if (!user) throw new Error("User not found");

  const match = (user.refreshTokens || []).find((t) => t.tokenHash === tokenHash);
  if (!match) throw new Error("Invalid refresh token");
  if (match.revokedAt) throw new Error("Refresh token revoked");
  if (match.expiresAt && new Date(match.expiresAt).getTime() < Date.now()) throw new Error("Refresh token expired");

  // Revoke the old token (rotation).
  await User.updateOne(
    { _id: userId, "refreshTokens.tokenHash": tokenHash },
    { $set: { "refreshTokens.$.revokedAt": new Date() } }
  );

  return issueRefreshTokenForUser(userId);
}

export async function clearRefreshCookie() {
  const store = await cookies();
  store.set(REFRESH_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export async function readRefreshCookie() {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value || null;
}

export function readBearerToken(req) {
  const header = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!header) return null;
  const [scheme, value] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer") return null;
  return value || null;
}

export async function getUserFromAccessToken(req) {
  const bearer = readBearerToken(req);
  const token = bearer || (await readAccessCookie());
  if (!token) return null;

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return null;
  }

  const userId = payload?.sub;
  if (!userId) return null;

  await connectDB();
  const user = await User.findById(userId).select("_id email name provider");
  if (!user) return null;

  return {
    userId: user._id.toString(),
    email: user.email,
    name: user.name,
  };
}
