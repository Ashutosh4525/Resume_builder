import crypto from "crypto";
import { cookies } from "next/headers";

const CSRF_COOKIE = "rb_csrf";
const CSRF_TTL_SECONDS = 2 * 60 * 60; // 2h

function csrfCookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: false,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: CSRF_TTL_SECONDS,
  };
}

export async function ensureCsrfToken() {
  const store = await cookies();
  const existing = store.get(CSRF_COOKIE)?.value;
  if (existing) return existing;

  const token = crypto.randomBytes(32).toString("base64url");
  store.set(CSRF_COOKIE, token, csrfCookieOptions());
  return token;
}

export async function readCsrfToken() {
  const store = await cookies();
  return store.get(CSRF_COOKIE)?.value || null;
}

export async function assertCsrf(req) {
  const method = (req?.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  const fetchSite = req?.headers?.get?.("sec-fetch-site");
  if (fetchSite && fetchSite.toLowerCase() === "cross-site") {
    throw new Error("Cross-site request blocked");
  }

  const cookieToken = await readCsrfToken();
  const headerToken = req?.headers?.get?.("x-csrf-token") || req?.headers?.get?.("X-CSRF-Token");
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    throw new Error("CSRF token missing or invalid");
  }
}
