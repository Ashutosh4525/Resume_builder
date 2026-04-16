"use client";

import { useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { authFetch } from "@/lib/clientAuth";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await authFetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Request failed");

      setMessage("If that email exists, we sent a one-time code (OTP).");
    } catch (err) {
      setError(err?.message || "Request failed");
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
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Forgot password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Enter your email and we’ll send a one-time code (OTP) if the account exists.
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
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

            <button type="submit" className="btn w-full" disabled={loading}>
              {loading ? "Sending..." : "Send reset"}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            Have a code already?{" "}
            <Link
              className="text-slate-900 underline decoration-slate-300 underline-offset-4"
              href={email ? `/reset?email=${encodeURIComponent(email)}` : "/reset"}
            >
              Reset password
            </Link>
          </p>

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
