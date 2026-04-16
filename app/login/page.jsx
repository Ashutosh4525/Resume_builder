"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { authFetch } from "@/lib/clientAuth";
// import AuthButton from "@/components/AuthButton"

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/resume";
  const nextAuthError = searchParams.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await authFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Login failed");

      router.replace(callbackUrl);
    } catch (err) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError("");

    try {
      // Let NextAuth handle the redirect to Google. `redirect: false` relies on
      // parsing a JSON payload, which has been flaky with App Router routing here.
      await signIn("google", { callbackUrl });
    } catch (err) {
      setError(err?.message || "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e0e7ff_0%,#f8fafc_38%,#eef2ff_100%)]">
      <SiteHeader ctaLabel="Open Resume" ctaHref="/resume" showAuthActions={false} />

      <main className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl place-items-center px-6 py-12 lg:grid-cols-2 lg:gap-12">
        <section className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-violet-700">ResumeAI</p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            Build a resume that looks polished and stays editable.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
            Save resumes, switch templates, import your own design reference, and keep every version in one workspace.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {["Email or Google", "Export PDF/DOCX", "AI scoring + ATS"].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur"
              >
                <p className="text-sm font-medium text-slate-800">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-secondary">
              Home
            </Link>
            <Link href="/resume" className="btn">
              Resume Workspace
            </Link>
          </div>
        </section>

        <section className="w-full max-w-md rounded-3xl border border-white/60 bg-white/90 p-8 shadow-2xl backdrop-blur">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Welcome back</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">Sign in</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in with email/password or continue with Google.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              className="input"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              required
            />
            <input
              className="input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="current-password"
              required
            />

            {nextAuthError ? <p className="text-sm text-red-600">Google sign-in error: {nextAuthError}</p> : null}
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <button type="submit" className="btn w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <div className="flex items-center justify-between gap-3 text-sm">
              <Link href="/signup" className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950">
                Create account
              </Link>
              <Link href="/forgot" className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950">
                Forgot password?
              </Link>
            </div>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs uppercase tracking-[0.28em] text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading || loading}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-900 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.45)] transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#FFC107"
                    d="M43.611 20.083H42V20H24v8h11.303C33.654 32.658 29.24 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306 14.691l6.571 4.819C14.655 16.108 19.008 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.166 0 9.86-1.977 13.409-5.197l-6.19-5.238C29.21 35.091 26.715 36 24 36c-5.218 0-9.62-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611 20.083H42V20H24v8h11.303a12.05 12.05 0 0 1-4.087 5.565l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                  />
                </svg>
              </span>
              {googleLoading ? "Opening Google…" : "Sign in with Google"}
            </button>
            {/* <AuthButton/> */}
          </div>

          {/* <div className="mt-8 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-medium text-slate-900">Token-based security</p>
            <ul className="mt-2 space-y-1">
              <li>- Short-lived access token stored in an httpOnly cookie</li>
              <li>- Refresh token stored in an httpOnly cookie</li>
              <li>- CSRF protection for unsafe requests</li>
              <li>- Password reset supported</li>
            </ul>
          </div> */}
        </section>
      </main>
    </div>
  );
}
