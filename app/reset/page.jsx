"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { authFetch } from "@/lib/clientAuth";

export default function ResetPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(presetEmail);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await authFetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Reset failed");

      setMessage("Password updated. You can sign in now.");
      setTimeout(() => router.replace("/login"), 700);
    } catch (err) {
      setError(err?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e0e7ff_0%,#f8fafc_38%,#eef2ff_100%)]">
      <SiteHeader ctaLabel="Sign in" ctaHref="/login" showAuthActions={false} />

      <main className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl place-items-center px-6 py-12">
        <section className="w-full max-w-md rounded-3xl border border-white/60 bg-white/90 p-8 shadow-2xl backdrop-blur">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Reset</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Set a new password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Enter the one-time code (OTP) you received in your email.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-3">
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
              placeholder="6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />

            <input
              className="input"
              placeholder="New password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />

            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

            <button type="submit" className="btn w-full" disabled={loading || !email || !otp}>
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Back to{" "}
            <Link href="/login" className="text-slate-900 underline decoration-slate-300 underline-offset-4">
              login
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
