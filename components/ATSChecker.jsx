"use client";
import { useState } from "react";

export default function ATSChecker({ resume }) {
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    setLoading(true);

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
    }

    setLoading(false);
  };

  return (
    <div className="p-4 border mt-4">
      <h2 className="font-bold">ATS Checker</h2>

      <textarea
        placeholder="Paste job description..."
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
        className="w-full border p-2 mt-2"
      />

      <button
        onClick={handleCheck}
        className="bg-purple-600 text-white px-4 py-2 mt-2"
      >
        {loading ? "Analyzing..." : "Check ATS Score"}
      </button>

      {result && (
        <div className="mt-4">
          <h3>Score: {result.score}/100</h3>

          <h4 className="mt-2 font-semibold">Missing Keywords:</h4>
          <ul>
            {result.missingKeywords.map((k, i) => (
              <li key={i}>• {k}</li>
            ))}
          </ul>

          <h4 className="mt-2 font-semibold">Improvements:</h4>
          <ul>
            {result.improvements.map((imp, i) => (
              <li key={i}>• {imp}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}