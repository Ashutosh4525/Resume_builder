const CSRF_COOKIE = "rb_csrf";

function readCookie(name) {
  if (typeof document === "undefined") return null;

  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";").map((part) => part.trim());

  for (const part of parts) {
    if (!part.startsWith(prefix)) continue;

    try {
      return decodeURIComponent(part.slice(prefix.length));
    } catch {
      return part.slice(prefix.length);
    }
  }

  return null;
}

export async function ensureCsrfToken() {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;

  // Avoid NextAuth's reserved CSRF route; this app manages its own token.
  const res = await fetch("/api/csrf", { method: "GET", credentials: "include" });
  const data = await res.json().catch(() => null);

  if (!data?.success) {
    throw new Error(data?.error || "Failed to initialize CSRF token");
  }

  return readCookie(CSRF_COOKIE) || data?.data?.csrfToken || null;
}

export async function authFetch(input, init = {}) {
  const headers = new Headers(init.headers || {});
  const method = (init.method || "GET").toUpperCase();
  const url = typeof input === "string" ? input : input.url;
  const isAuthRoute =
    url.includes("/api/auth/login") ||
    url.includes("/api/auth/signup") ||
    url.includes("/api/auth/refresh");

  if (!isAuthRoute && method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const token = await ensureCsrfToken();
    if (token) headers.set("X-CSRF-Token", token);
  }

  return fetch(input, {
    ...init,
    headers,
    credentials: "include",
  });
}

export async function refreshAccessToken() {
  const res = await authFetch("/api/auth/refresh", { method: "POST" });
  const data = await res.json().catch(() => null);
  if (!data?.success) throw new Error(data?.error || "Refresh failed");
  return true;
}

export async function checkAccess() {
  const res = await fetch("/api/auth/me", { method: "GET", credentials: "include" });
  const data = await res.json().catch(() => null);
  if (!data?.success) return null;
  return data?.data?.user || null;
}
