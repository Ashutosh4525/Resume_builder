"use client";

import { useState } from "react";

export default function ATSChecker({ resume }) {
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    if (!jobDesc.trim()) {
      setError("Paste a job description first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai/ats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume,
          jobDescription: jobDesc,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.error || "Unable to analyze resume.");
      }
    } catch (err) {
      setError("ATS analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">ATS Checker</h2>
        <p className="text-sm text-slate-500">Compare your resume to a job description and identify gaps.</p>
      </div>

      <textarea
        placeholder="Paste job description..."
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
        className="input min-h-40"
      />

      <button
        onClick={handleCheck}
        className="btn"
        type="button"
      >
        {loading ? "Analyzing..." : "Check ATS Score"}
      </button>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {result && (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-slate-900">Score</h3>
            <span className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white">
              {result.score}/100
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold text-slate-900">Missing Keywords</h4>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {result.missingKeywords.map((k, i) => (
                  <li key={i}>- {k}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900">Improvements</h4>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {result.improvements.map((imp, i) => (
                  <li key={i}>- {imp}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
