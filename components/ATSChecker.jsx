"use client";

import { useState } from "react";
import { normalizeResume } from "@/lib/resume";

export default function ATSChecker({ resume, updateResume }) {
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [improvedResume, setImprovedResume] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [fixLoading, setFixLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    if (!jobDesc.trim()) {
      setError("Paste job description first.");
      return;
    }

    setAtsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai/ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription: jobDesc }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "ATS analysis failed");

      setResult(data.data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setAtsLoading(false);
    }
  };

  const bulletsFromItem = (item) => {
    if (Array.isArray(item?.points) && item.points.length) return item.points;
    if (typeof item?.description !== "string") return [];

    return item.description
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  };

  const handleAutoFix = async () => {
    if (!jobDesc.trim()) {
      setError("Paste job description first.");
      return;
    }

    setFixLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai/improve-full", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription: jobDesc }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Resume optimization failed");

      setImprovedResume(normalizeResume(data.data));
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setFixLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score < 50) return "bg-red-500";
    if (score < 75) return "bg-yellow-500";
    return "bg-green-600";
  };

  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-semibold">ATS Check</h2>

      <textarea
        placeholder="Paste the job description"
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
        className="input min-h-40"
      />

      <button onClick={handleCheck} className="btn" disabled={atsLoading || fixLoading}>
        {atsLoading ? "Analyzing..." : "Check score"}
      </button>

      {error && <p className="text-red-500">{error}</p>}

      {result && (
        <div className="rounded-xl border p-4">
          <p className="font-semibold">Score: {result.score}/100</p>

          <div className="mt-2 h-2 rounded bg-gray-200">
            <div
              className={`h-full ${getScoreColor(result.score)}`}
              style={{ width: `${result.score}%` }}
            />
          </div>

          <ul className="mt-3 text-sm">
            {result.missingKeywords?.map((keyword, index) => (
              <li key={index}>- {keyword}</li>
            ))}
          </ul>

          <ul className="mt-3 text-sm">
            {result.improvements?.map((improvement, index) => (
              <li key={index}>
                - {improvement.text} (+{improvement.impact}%)
              </li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={handleAutoFix} className="btn" disabled={atsLoading || fixLoading}>
        {fixLoading ? "Optimizing..." : "Optimize resume"}
      </button>

      {improvedResume && (
        <div className="rounded-xl border bg-white p-4">
          <h3 className="font-semibold">Updated resume</h3>

          <p className="mt-2 text-sm">
            <strong>Summary:</strong> {improvedResume.summary}
          </p>

          {improvedResume.experience?.map((exp, index) => (
            <div key={index} className="mt-2">
              <p className="font-medium">
                {exp.title} - {exp.company}
              </p>
              <ul className="ml-5 list-disc text-sm">
                {bulletsFromItem(exp).map((point, pointIndex) => (
                  <li key={pointIndex}>{point}</li>
                ))}
              </ul>
            </div>
          ))}

          <button
            onClick={() => {
              if (typeof updateResume === "function") {
                updateResume(improvedResume);
                setImprovedResume(null);
              } else {
                console.warn("updateResume not provided");
              }
            }}
            className="btn mt-3"
            disabled={typeof updateResume !== "function"}
          >
            Apply Changes
          </button>
        </div>
      )}
    </div>
  );
}
