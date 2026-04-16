"use client";

import { useEffect, useMemo, useState } from "react";
import FitResumePreview from "@/components/FitResumePreview";
import { defaultCustomTemplate } from "@/components/templates/templateLibrary";
import { sanitizeTemplateConfig } from "@/lib/templateConfig";

const sampleResume = {
  name: "Demo Candidate",
  headline: "Full Stack Developer",
  email: "demo@example.com",
  phone: "+1 (555) 123-4567",
  location: "United States",
  website: "portfolio.example",
  linkedin: "linkedin.com/in/demo",
  summary: "Product-focused engineer who ships clean UI, reliable APIs, and measurable improvements.",
  skills: ["Next.js", "React", "Node.js", "Tailwind CSS", "MongoDB", "Testing"],
  experience: [
    {
      title: "Software Engineer",
      company: "Studio Labs",
      description: "Built responsive dashboards, improved design systems, and shipped a polished builder workflow.",
    },
  ],
  projects: [
    {
      name: "Resume Builder",
      description: "Designed a resume workflow with templates, previews, ATS analysis, and export features.",
    },
  ],
  education: [
    {
      school: "University",
      degree: "B.Tech",
      field: "Computer Science",
      description: "Focused on frontend systems and product development.",
    },
  ],
  sectionOrder: ["summary", "skills", "experience", "projects", "education"],
};

function clampNumber(value, { min, max, fallback }) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export default function TemplateDesignerPanel({
  templateId,
  onTemplateChange,
  templateConfig,
  onTemplateConfigChange,
}) {
  const [zoom, setZoom] = useState(0.78);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const referenceAsset = templateConfig?.referenceAsset || null;
  const canExportReference =
    referenceAsset?.type?.startsWith?.("image/") &&
    typeof referenceAsset?.url === "string" &&
    referenceAsset.url.startsWith("data:");

  useEffect(() => {
    return () => {
      if (
        referenceAsset?.type === "application/pdf" &&
        typeof referenceAsset?.url === "string" &&
        referenceAsset.url.startsWith("blob:")
      ) {
        URL.revokeObjectURL(referenceAsset.url);
      }
    };
  }, [referenceAsset]);

  useEffect(() => {
  const media = window.matchMedia("(max-width: 768px)");

  const handleChange = (e) => {
    setIsMobile(e.matches);
  };

  setIsMobile(media.matches);
  media.addEventListener("change", handleChange);

  return () => media.removeEventListener("change", handleChange);
}, []);

useEffect(() => {
  if (!isMobile) {
    setPreviewOpen(false);
  }
}, [isMobile]);

  const updateConfig = (patch) => {
    const next = sanitizeTemplateConfig(
      { ...(templateConfig || defaultCustomTemplate()), ...(patch || {}) },
      { keepReferenceAsset: true }
    );
    onTemplateConfigChange?.(next);
    if (onTemplateChange) onTemplateChange("custom");
  };

  const exportJson = ({ includeReference = false } = {}) => {
    const config = sanitizeTemplateConfig(templateConfig || defaultCustomTemplate(), {
      keepReferenceAsset: includeReference && canExportReference,
    });
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = (config.name || "custom-template")
      .toString()
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase();
    a.download = `${safeName || "custom-template"}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const importJson = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const next = sanitizeTemplateConfig(parsed, { keepReferenceAsset: true });
      onTemplateConfigChange?.(next);
      if (onTemplateChange) onTemplateChange("custom");
    } finally {
      event.target.value = "";
    }
  };

  const uploadReference = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isSupported = file.type.startsWith("image/") || file.type === "application/pdf";
    if (!isSupported) {
      event.target.value = "";
      return;
    }

    const url = file.type.startsWith("image/")
      ? await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Failed to read file"));
          reader.readAsDataURL(file);
        })
      : URL.createObjectURL(file);

    const inferredName = file.name ? `Custom (${file.name.replace(/\.[^.]+$/, "")})` : "Custom Import";

    updateConfig({
      name: templateId === "custom" && templateConfig?.name ? templateConfig.name : inferredName,
      referenceAsset: { name: file.name, type: file.type, url },
    });
    event.target.value = "";
  };

  const clearReference = () => {
    if (
      referenceAsset?.type === "application/pdf" &&
      typeof referenceAsset?.url === "string" &&
      referenceAsset.url.startsWith("blob:")
    ) {
      URL.revokeObjectURL(referenceAsset.url);
    }
    updateConfig({ referenceAsset: null });
  };

  const previewConfig = useMemo(() => {
    return sanitizeTemplateConfig(templateConfig || defaultCustomTemplate(), { keepReferenceAsset: true });
  }, [templateConfig]);

  return (
    <div className="mx-auto grid max-w-7xl gap-6 grid-cols-1 lg:grid-cols-[minmax(0,0.6fr)_minmax(420px,1.3fr)]">
      <section className="min-h-[calc(100vh-180px)] space-y-6">
        {/* <div className="mx-auto grid max-w-7xl gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]"> */}
        <div className="card ">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Basics</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Name</label>
              <input
                value={templateConfig?.name || ""}
                onChange={(e) => updateConfig({ name: e.target.value })}
                className="input mt-2"
                placeholder="Custom Import"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Layout</label>
              <select
                value={templateConfig?.layout || "single"}
                onChange={(e) => updateConfig({ layout: e.target.value })}
                className="input mt-2"
              >
                <option value="single">Single</option>
                <option value="sidebar">Sidebar</option>
                <option value="split">Split</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={templateConfig?.description || ""}
              onChange={(e) => updateConfig({ description: e.target.value })}
              className="input mt-2 min-h-24"
              placeholder="Describe what this template is for..."
            />
          </div>
        </div>

        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Colors</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[
              { key: "accent", label: "Accent", fallback: "#2563eb" },
              { key: "surface", label: "Surface", fallback: "#ffffff" },
              { key: "text", label: "Text", fallback: "#111827" },
              { key: "muted", label: "Muted", fallback: "#6b7280" },
            ].map((item) => (
              <div key={item.key}>
                <label className="block text-sm font-medium text-slate-700">{item.label}</label>
                <input
                  type="color"
                  className="mt-2 h-10 w-full rounded-2xl border border-slate-200 bg-white px-2"
                  value={templateConfig?.[item.key] || item.fallback}
                  onChange={(e) => updateConfig({ [item.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Typography</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Header align</label>
              <select
                className="input mt-2"
                value={templateConfig?.headerAlign || "left"}
                onChange={(e) => updateConfig({ headerAlign: e.target.value })}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Section title</label>
              <select
                className="input mt-2"
                value={templateConfig?.sectionTitleStyle || "plain"}
                onChange={(e) => updateConfig({ sectionTitleStyle: e.target.value })}
              >
                <option value="plain">Plain</option>
                <option value="line">Line + text</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Title position</label>
              <select
                className="input mt-2"
                value={templateConfig?.sectionTitlePlacement || "start"}
                onChange={(e) => updateConfig({ sectionTitlePlacement: e.target.value })}
              >
                <option value="start">Start</option>
                <option value="center">Center</option>
                <option value="end">End</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700">Section gap (px)</label>
            <input
              type="number"
              min="0"
              max="72"
              className="input mt-2"
              value={templateConfig?.sectionGap ?? 24}
              onChange={(e) =>
                updateConfig({ sectionGap: clampNumber(e.target.value, { min: 0, max: 72, fallback: 24 }) })
              }
            />
          </div>
        </div>

        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Dividers</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(templateConfig?.dividerEnabled)}
                onChange={(e) => updateConfig({ dividerEnabled: e.target.checked })}
              />
              Divider between sections
            </label>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Divider color</label>
              <input
                type="color"
                className="mt-2 h-10 w-full rounded-2xl border border-slate-200 bg-white px-2"
                value={templateConfig?.dividerColor || "#e5e7eb"}
                onChange={(e) => updateConfig({ dividerColor: e.target.value })}
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Thickness</label>
              <input
                type="number"
                min="1"
                max="8"
                className="input mt-2"
                value={templateConfig?.dividerThickness ?? 1}
                onChange={(e) =>
                  updateConfig({
                    dividerThickness: clampNumber(e.target.value, { min: 1, max: 8, fallback: 1 }),
                  })
                }
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Margin Y</label>
              <input
                type="number"
                min="0"
                max="48"
                className="input mt-2"
                value={templateConfig?.dividerMarginY ?? 12}
                onChange={(e) =>
                  updateConfig({
                    dividerMarginY: clampNumber(e.target.value, { min: 0, max: 48, fallback: 12 }),
                  })
                }
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Reference</p>
          <p className="mt-2 text-sm text-slate-600">
            Upload an image or PDF as a visual reference. This does not auto-convert it into JSON, but you can keep it
            beside your live preview.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-1 ">
            <div>
              <label className="block text-sm font-medium text-slate-700">Upload reference</label>
              <input type="file" accept="image/*,application/pdf" onChange={uploadReference} className="input mt-2 py-2" />
              <p className="mt-2 text-xs text-slate-500">Tip: upload an image if you want “Export + reference”.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch lg:items-center justify-end lg:justify-center gap-2">
              <button type="button" onClick={() => exportJson()} className="btn-secondary w-full lg:w-auto">
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => exportJson({ includeReference: true })}
                className="btn-secondary w-full lg:w-auto"
                disabled={!canExportReference}
                title={canExportReference ? "Includes image reference as a data URL" : "Upload an image reference to enable"}
              >
                Export + reference
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Import config JSON</label>
              <input type="file" accept="application/json,.json" onChange={importJson} className="input mt-2 py-2" />
            </div>
            <div className="flex items-end justify-end">
              <button type="button" onClick={() => updateConfig(defaultCustomTemplate())} className="btn-secondary">
                Reset to default
              </button>
            </div>
          </div>

          {referenceAsset ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{referenceAsset.name}</p>
                  <p className="text-xs text-slate-500">Reference asset</p>
                </div>
                <button type="button" onClick={clearReference} className="btn-secondary px-4 py-2">
                  Remove
                </button>
              </div>
              <div className="p-4">
                {referenceAsset.type === "application/pdf" ? (
                  <iframe title="Reference PDF" src={referenceAsset.url} className="h-120 w-full rounded-xl" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={referenceAsset.url} alt="Reference" className="max-h-130 w-full rounded-xl object-contain" />
                )}
              </div>
            </div>
          ) : null}
        </div>
        {/* </div> */}
      </section>

      {isMobile && (
        <button
          onClick={() => setPreviewOpen(true)}
          className="fixed bottom-6 right-6 z-50 rounded-full bg-black px-5 py-3 text-white shadow-lg"
        >
          Preview Resume
        </button>
      )}

      {!isMobile && (
        <aside className="space-y-4 lg:sticky lg:top-6 lg:h-[calc(100vh-6rem)] ">
          {/* <div className="card w-full h-330"> */}
          <div className="card w-full flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live Preview</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">Dummy resume</p>
              </div>
              <button type="button" onClick={() => setPreviewOpen((v) => !v)} className="btn-secondary px-4 py-2">
                {previewOpen ? "Hide" : "Show"}
              </button>
            </div>

            {previewOpen ? (
              <>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500">Zoom</span>
                    <input
                      type="range"
                      min="0.45"
                      max="1.05"
                      step="0.01"
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                    />
                    <span className="text-sm text-slate-600">{Math.round(zoom * 100)}%</span>
                  </div>
                  <button type="button" onClick={() => setZoom(0.78)} className="btn-secondary px-4 py-2">
                    Reset
                  </button>
                </div>
                <div className="mt-4 flex-1 min-h-0 overflow-hidden">
                  <FitResumePreview
                    templateId="custom"
                    templateConfig={previewConfig}
                    data={sampleResume}
                    zoom={zoom}
                    onZoomClamp={(next) => setZoom(next)}
                    frame="tight"
                    className=" w-full"
                  />
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-600">Hide preview while you focus on controls. Your changes still save.</p>
            )}
          </div>
        </aside>
      )}

      {isMobile && previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl h-[90vh] rounded-2xl overflow-hidden relative">
            
            {/* Close Button */}
            <button
              onClick={() => setPreviewOpen(false)}
              className="absolute top-3 right-3 z-10 bg-white rounded-full px-3 py-1 shadow"
            >
              ✕
            </button>

            {/* Preview */}
            <FitResumePreview
              templateId="custom"
              templateConfig={previewConfig}
              data={sampleResume}
              zoom={0.7}
              frame="tight"
              className="h-full w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
