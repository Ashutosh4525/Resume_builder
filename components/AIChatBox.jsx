"use client";

import { useState } from "react";

export default function AIChatBox({ onGenerate }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("Add a short summary before generating.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (data.success) {
        onGenerate(data.data);
      } else {
        setError(data.error || "Failed to generate resume.");
      }
    } catch (err) {
      setError("Something went wrong while generating.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">AI Resume Starter</h2>
          <p className="text-sm text-slate-500">Generate a structured draft from a short summary.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="btn-secondary px-4 py-2"
          aria-expanded={open}
        >
          {open ? "Hide" : "Open"}
        </button>
      </div>

      {open ? (
        <>
          <textarea
            placeholder="Describe your experience..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input mt-4 min-h-32"
          />

          <button onClick={handleGenerate} className="btn mt-3" type="button">
            {loading ? "Generating..." : "Generate Resume"}
          </button>

          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        </>
      ) : (
        <p className="mt-4 text-sm text-slate-600">
          Keep this collapsed while editing. Open it when you want a quick first draft.
        </p>
      )}
    </div>
  );
}
