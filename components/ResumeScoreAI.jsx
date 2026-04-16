"use client";

import { useState } from "react";

export default function ResumeScoreAI({ resume }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Scoring failed");
      setResult(data.data);
    } catch (err) {
      setError(err?.message || "Scoring failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Resume Scoring AI</h2>
          <p className="text-sm text-slate-500">Get strengths, issues, and quick fixes. No job description needed.</p>
        </div>
        <button type="button" onClick={run} className="btn" disabled={loading}>
          {loading ? "Scoring..." : "Score my resume"}
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900">Overall score</p>
            <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
              {result.score}/100
            </span>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Strengths</h4>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {(result.strengths || []).slice(0, 5).map((item, idx) => (
                  <li key={`s-${idx}`}>- {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Issues</h4>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {(result.issues || []).slice(0, 5).map((item, idx) => (
                  <li key={`i-${idx}`}>- {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Quick fixes</h4>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {(result.quickFixes || []).slice(0, 5).map((item, idx) => (
                  <li key={`q-${idx}`}>- {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

