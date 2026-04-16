"use client";

import { useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { authFetch } from "@/lib/clientAuth";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await authFetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Change password failed");

      setMessage("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err?.message || "Change password failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e0e7ff_0%,#f8fafc_38%,#eef2ff_100%)]">
      <SiteHeader ctaLabel="Resume" ctaHref="/resume" showAuthActions={false} />

      <main className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl place-items-center px-6 py-12">
        <section className="w-full max-w-md rounded-3xl border border-white/60 bg-white/90 p-8 shadow-2xl backdrop-blur">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Security</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Change password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              This works for email/password accounts. Google-only accounts don’t have a local password.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-3">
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

          <p className="mt-6 text-sm text-slate-600">
            Back to{" "}
            <Link href="/resume" className="text-slate-900 underline decoration-slate-300 underline-offset-4">
              resume
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}

