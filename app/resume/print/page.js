"use client";

import { useEffect, useState } from "react";
import ResumePreview from "@/components/ResumePreview";
import { defaultCustomTemplate } from "@/components/templates/templateLibrary";
import { normalizeResume } from "@/lib/resume";
import { WORKSPACE_BASE_KEY, WORKSPACE_ACTIVE_KEY } from "@/lib/workspaceStorage";

export default function ResumePrintPage() {
  const [ready, setReady] = useState(false);
  const [resume, setResume] = useState(normalizeResume());
  const [templateId, setTemplateId] = useState("modern-1");
  const [templateConfig, setTemplateConfig] = useState(defaultCustomTemplate());

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const explicitKey = params.get("ws");
      const key = explicitKey || window.localStorage.getItem(WORKSPACE_ACTIVE_KEY) || WORKSPACE_BASE_KEY;

      const saved = window.localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        setResume(normalizeResume(parsed.resume));
        setTemplateId(parsed.templateId || "modern-1");
        setTemplateConfig(parsed.templateConfig || defaultCustomTemplate());
      }
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;

    const timer = window.setTimeout(() => {
      window.print();
    }, 500);

    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <main className="min-h-screen bg-slate-100 p-4 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-5xl items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Export mode</p>
          <h1 className="text-lg font-semibold text-slate-900">Print or save as PDF</h1>
        </div>
        <button type="button" onClick={() => window.print()} className="btn">
          Print
        </button>
      </div>

      <div className="mx-auto max-w-5xl print:max-w-none">
        {ready ? (
          <ResumePreview templateId={templateId} templateConfig={templateConfig} data={resume} variant="raw" />
        ) : (
          <div className="rounded-3xl bg-white p-8 text-slate-500 shadow-sm">Loading printable resume...</div>
        )}
      </div>
    </main>
  );
}
