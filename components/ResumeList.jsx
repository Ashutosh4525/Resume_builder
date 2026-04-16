"use client";
import { useEffect, useState } from "react";
import { authFetch } from "@/lib/clientAuth";

export default function ResumeList({ onSelect }) {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResumes = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await authFetch("/api/resume");
        const data = await res.json();

        if (data.success) {
          setResumes(data.data);
        } else {
          setError(data.error || "Could not load saved resumes.");
        }
      } catch (err) {
        setError("Could not load saved resumes.");
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, []);

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Saved Resumes</h2>
        <span className="text-sm text-slate-500">{resumes.length} items</span>
      </div>

      {loading ? <p className="text-sm text-slate-500">Loading saved resumes...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="space-y-2">
        {resumes.map((r) => (
          <button
            key={r._id}
            className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100"
            onClick={() => onSelect(r)}
            type="button"
          >
            <span className="font-medium text-slate-900">{r.title}</span>
            <span className="text-xs text-slate-500">Open</span>
          </button>
        ))}

        {!loading && !error && resumes.length === 0 ? (
          <p className="text-sm text-slate-500">No saved resumes yet.</p>
        ) : null}
      </div>
    </div>
  );
}
