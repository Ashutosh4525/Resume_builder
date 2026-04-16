"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import SiteHeader from "@/components/SiteHeader";
import { authFetch, checkAccess, refreshAccessToken } from "@/lib/clientAuth";

export default function AccountPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [tokenUser, setTokenUser] = useState(null);
  const [tokenReady, setTokenReady] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const ensureAuth = async () => {
      if (status === "authenticated") {
        if (!cancelled) {
          setTokenUser(null);
          setTokenReady(true);
        }
        return;
      }

      if (status !== "unauthenticated") return;

      try {
        const user = await checkAccess();
        if (user) {
          if (!cancelled) {
            setTokenUser(user);
            setTokenReady(true);
          }
          return;
        }

        await refreshAccessToken();
        const refreshedUser = await checkAccess();
        if (!refreshedUser) throw new Error("Unauthorized");
        if (!cancelled) {
          setTokenUser(refreshedUser);
          setTokenReady(true);
        }
      } catch {
        if (!cancelled) {
          setTokenUser(null);
          setTokenReady(true);
        }
        router.replace("/login?callbackUrl=/account");
      }
    };

    ensureAuth();
    return () => {
      cancelled = true;
    };
  }, [router, status]);

  const signedInUser = useMemo(() => {
    if (session?.user) {
      return {
        mode: "nextauth",
        id: session.user.id || "",
        email: session.user.email || "",
        name: session.user.name || "",
      };
    }
    if (tokenUser) {
      return {
        mode: "token",
        id: tokenUser.userId || "",
        email: tokenUser.email || "",
        name: tokenUser.name || "",
      };
    }
    return null;
  }, [session?.user, tokenUser]);

  const canChangePassword = signedInUser?.mode === "token";

  const submit = async (event) => {
    event.preventDefault();
    if (!canChangePassword) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await authFetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => null);
      if (!data?.success) throw new Error(data?.error || "Change password failed");

      setMessage("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err?.message || "Change password failed");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || (status === "unauthenticated" && !tokenReady)) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading account...
      </div>
    );
  }

  if (!signedInUser) return null;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e0e7ff_0%,#f8fafc_38%,#eef2ff_100%)]">
      <SiteHeader ctaLabel="Resume" ctaHref="/resume" showAuthActions />

      <main className="mx-auto max-w-4xl px-6 py-12">
        <section className="rounded-3xl border border-white/60 bg-white/90 p-8 shadow-2xl backdrop-blur">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Account</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Profile & security</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Manage your account details and password.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-950">Signed in as</h2>
              <p className="mt-2 text-sm text-slate-700">
                {signedInUser.name ? <span className="font-medium">{signedInUser.name}</span> : "User"}
              </p>
              <p className="mt-1 text-sm text-slate-600">{signedInUser.email || "—"}</p>
              <p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-500">
                {signedInUser.mode === "nextauth" ? "Google / NextAuth" : "Email / Password"}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-950">Change password</h2>
              {canChangePassword ? (
                <form onSubmit={submit} className="mt-4 space-y-3">
                  <input
                    className="input"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                  <input
                    className="input"
                    placeholder="New password (min 8 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />

                  {error ? <p className="text-sm text-red-600">{error}</p> : null}
                  {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

                  <button type="submit" className="btn w-full" disabled={loading}>
                    {loading ? "Updating..." : "Update password"}
                  </button>
                </form>
              ) : (
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  This account is signed in with Google. It doesn’t have a local password to change.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

