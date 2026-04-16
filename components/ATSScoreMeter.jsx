"use client";

import { scoreResumeATS } from "@/lib/ats";

export default function ATSScoreMeter({ resume }) {
  const { score, missing } = scoreResumeATS(resume);

  const tone =
    score >= 85 ? "bg-emerald-500" : score >= 70 ? "bg-sky-500" : score >= 55 ? "bg-amber-500" : "bg-rose-500";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live ATS meter</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">Readiness score</p>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-sm font-semibold text-white">{score}/100</span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full ${tone}`} style={{ width: `${score}%` }} />
      </div>

      {missing.length ? (
        <p className="mt-3 text-xs text-slate-500">Next: {missing[0]}</p>
      ) : (
        <p className="mt-3 text-xs text-slate-500">Nice. Your baseline ATS structure looks solid.</p>
      )}
    </div>
  );
}

