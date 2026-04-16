"use client";

import { useEffect, useState } from "react";
import ResumePreview from "./ResumePreview";
import FitResumePreview from "./FitResumePreview";
import { builtInTemplates, defaultCustomTemplate } from "./templates/templateLibrary";
import { sanitizeTemplateConfig } from "@/lib/templateConfig";
import { useWorkspaceActions } from "@/components/workspace/WorkspaceActionsContext";

const templateIds = Object.keys(builtInTemplates);

const sampleResume = {
  name: "Ashutosh Pal",
  headline: "Full Stack Developer",
  email: "ashutosh@example.com",
  phone: "+91 90000 00000",
  location: "India",
  website: "ashutosh.dev",
  linkedin: "linkedin.com/in/ashutoshpal",
  summary:
    "Product-focused engineer who builds clean web experiences, works with AI workflows, and cares about polish.",
  skills: ["Next.js", "React", "Node.js", "Tailwind CSS", "MongoDB", "AI Tools"],
  experience: [
    {
      title: "Frontend Developer",
      company: "Studio Labs",
      description:
        "Built responsive dashboards, improved component systems, and shipped a polished builder experience.",
    },
  ],
  projects: [
    {
      name: "Resume Builder",
      description: "Designed a resume workflow with templates, previews, ATS analysis, and PDF export.",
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

export default function TemplateGallery({ templateId, onTemplateChange, templateConfig, onTemplateConfigChange }) {
  const workspaceActions = useWorkspaceActions();
  const [assetPreview, setAssetPreview] = useState(templateConfig?.referenceAsset || null);
  const [zoom, setZoom] = useState(0.78);
  const [exploreId, setExploreId] = useState(null);

  useEffect(() => {
    // If we previously created a blob URL (PDF), clean it up when replaced/unmounted.
    return () => {
      if (assetPreview?.type === "application/pdf" && typeof assetPreview.url === "string" && assetPreview.url.startsWith("blob:")) {
        URL.revokeObjectURL(assetPreview.url);
      }
    };
  }, [assetPreview]);

  useEffect(() => {
    setAssetPreview(templateConfig?.referenceAsset || null);
  }, [templateConfig]);

  const selectedName = builtInTemplates[templateId]?.name || templateConfig?.name || "Custom Template";

  const updateCustomTemplate = (patch) => {
    const next = sanitizeTemplateConfig({
      ...(templateConfig || defaultCustomTemplate()),
      ...(patch || {}),
    }, { keepReferenceAsset: true });
    onTemplateConfigChange?.(next);
    onTemplateChange?.("custom");
  };

  const canExportReference =
    assetPreview?.type?.startsWith?.("image/") &&
    typeof assetPreview?.url === "string" &&
    assetPreview.url.startsWith("data:");

  const exportCustomTemplate = ({ includeReference = false } = {}) => {
    const config = sanitizeTemplateConfig(templateConfig || defaultCustomTemplate(), {
      keepReferenceAsset: includeReference && canExportReference,
    });

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(config.name || "custom-template").toString().trim().replace(/\s+/g, "-").toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const openDesigner = () => {
    if (workspaceActions?.openTab) {
      workspaceActions.openTab("designer");
      return;
    }
    window.location.href = "/resume#designer";
  };

  const PreviewViewport = ({ id, config, heightClass = "h-[260px]", scale = 0.40 }) => {
    return (
      <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 ${heightClass}`}>
        <div
          className="origin-top-left"
          style={{ transform: `scale(${scale})`, width: "150px" }}
        >
          <div className="p-3">
            <ResumePreview templateId={id} templateConfig={config} data={sampleResume} variant="raw" />
          </div>
        </div>
      </div>
    );
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      onTemplateConfigChange?.(sanitizeTemplateConfig(parsed, { keepReferenceAsset: true }));
      onTemplateChange?.("custom");
    } finally {
      event.target.value = "";
    }
  };

  const handleAssetUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isSupported =
      file.type.startsWith("image/") || file.type === "application/pdf";

    if (!isSupported) {
      event.target.value = "";
      return;
    }

    const url =
      file.type.startsWith("image/")
        ? await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("Failed to read file"));
            reader.readAsDataURL(file);
          })
        : URL.createObjectURL(file);
    const referenceAsset = {
      name: file.name,
      type: file.type,
      url,
    };

    const inferredName = file.name
      ? `Custom (${file.name.replace(/\.[^.]+$/, "")})`
      : "Custom Import";

    updateCustomTemplate({
      referenceAsset,
      name: templateId === "custom" && templateConfig?.name ? templateConfig.name : inferredName,
    });
    setAssetPreview(referenceAsset);
    event.target.value = "";
  };

  const clearAsset = () => {
    if (assetPreview?.type === "application/pdf" && typeof assetPreview.url === "string" && assetPreview.url.startsWith("blob:")) {
      URL.revokeObjectURL(assetPreview.url);
    }
    updateCustomTemplate({ referenceAsset: null });
    setAssetPreview(null);
  };

  const openExplore = (id) => {
    setExploreId(id);
    workspaceActions?.setOverlay?.("templateExplore");
  };

  const closeExplore = () => {
    setExploreId(null);
    if (workspaceActions?.overlay === "templateExplore") {
      workspaceActions?.setOverlay?.(null);
    }
  };

  useEffect(() => {
    if (!exploreId) return;
    if (workspaceActions?.overlay !== "templateExplore") setExploreId(null);
  }, [exploreId, workspaceActions?.overlay]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Selected template</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              {selectedName}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => openExplore(templateId)} className="btn-secondary">
              Explore
            </button>
            <button type="button" onClick={() => onTemplateChange?.("modern-1")} className="btn-secondary">
              Default
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-700">Scroll to explore. Use zoom for readability.</p>
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-600">Zoom</label>
              <input
                type="range"
                min="0.5"
                max="1.05"
                step="0.01"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
              <span className="text-sm text-slate-600">{Math.round(zoom * 100)}%</span>
            </div>
          </div>

          <div className="h-130 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
            <FitResumePreview
              templateId={templateId}
              templateConfig={templateConfig}
              data={sampleResume}
              zoom={zoom}
              onZoomClamp={(next) => setZoom(next)}
              frame="tight"
              className="h-full w-full"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templateIds.map((id) => {
          const template = builtInTemplates[id];
          const active = templateId === id;

          return (
            <div
              key={id}
              type="button"
              onClick={() => onTemplateChange?.(id)}
              className={`rounded-3xl border p-5 text-left transition ${
                active
                  ? "border-violet-500 bg-violet-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
              }`}
            >
              <PreviewViewport id={id} config={null} />

              <div className="mt-4">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{template.name}</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: template.accent }} />
                  <span className="text-sm text-slate-500">{template.layout}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">{active ? "Selected" : "Click to select"}</span>
                <button type="button" onClick={(e) => { e.stopPropagation(); openExplore(id); }} className="btn-secondary">
                  Explore
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-5">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
          Custom template import
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          Upload a JSON template config to change the layout, section order, and colors without creating a new JSX file.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Template config JSON</label>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="input mt-2 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Reference upload</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleAssetUpload}
              className="input mt-2 py-2"
            />
            <p className="mt-2 text-xs text-slate-500">
              Use a PDF or image as a visual reference. Images are stored locally so they survive refresh; PDFs may need re-upload after reload.
              This does not auto-convert the design into a JSON template, but you can tweak the quick controls and export a starter JSON config.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onTemplateConfigChange?.(defaultCustomTemplate())}
            className="btn-secondary"
          >
            Reset custom template
          </button>
          <button
            type="button"
            onClick={() => onTemplateChange?.("custom")}
            className="btn"
          >
            Use custom template
          </button>
        </div>

        {templateId === "custom" ? (
          <p className="mt-3 text-sm text-emerald-700">
            Custom template is active{templateConfig?.name ? `: ${templateConfig.name}` : "."}
          </p>
        ) : null}

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Quick layout controls</p>
              <p className="mt-1 text-xs text-slate-600">
                Align header text, add section dividers, and tweak spacing (saved into the custom template config).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={openDesigner} className="btn-secondary">
                Open designer
              </button>
              <button type="button" onClick={() => exportCustomTemplate()} className="btn-secondary">
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => exportCustomTemplate({ includeReference: true })}
                className="btn-secondary"
                disabled={!canExportReference}
                title={canExportReference ? "Includes the uploaded image reference as a data URL" : "Upload an image reference to enable"}
              >
                Export + reference
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Header alignment</label>
              <select
                className="input mt-2"
                value={templateConfig?.headerAlign || "left"}
                onChange={(e) => updateCustomTemplate({ headerAlign: e.target.value })}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Section title style</label>
              <select
                className="input mt-2"
                value={templateConfig?.sectionTitleStyle || "plain"}
                onChange={(e) => updateCustomTemplate({ sectionTitleStyle: e.target.value })}
              >
                <option value="plain">Plain</option>
                <option value="line">Line + text</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Title text position</label>
              <select
                className="input mt-2"
                value={templateConfig?.sectionTitlePlacement || "start"}
                onChange={(e) => updateCustomTemplate({ sectionTitlePlacement: e.target.value })}
              >
                <option value="start">Start</option>
                <option value="center">Middle</option>
                <option value="end">End</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div className="flex items-center gap-3">
              <input
                id="dividerEnabled"
                type="checkbox"
                checked={Boolean(templateConfig?.dividerEnabled)}
                onChange={(e) => updateCustomTemplate({ dividerEnabled: e.target.checked })}
              />
              <label htmlFor="dividerEnabled" className="text-sm font-medium text-slate-700">
                Divider between sections
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Divider color</label>
              <input
                type="color"
                className="mt-2 h-10 w-full rounded-2xl border border-slate-200 bg-white px-2"
                value={templateConfig?.dividerColor || "#e5e7eb"}
                onChange={(e) => updateCustomTemplate({ dividerColor: e.target.value })}
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Divider thickness</label>
              <input
                type="number"
                min="1"
                max="8"
                className="input mt-2"
                value={templateConfig?.dividerThickness ?? 1}
                onChange={(e) => updateCustomTemplate({ dividerThickness: Number(e.target.value) })}
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Divider margin (px)</label>
              <input
                type="number"
                min="0"
                max="48"
                className="input mt-2"
                value={templateConfig?.dividerMarginY ?? 12}
                onChange={(e) => updateCustomTemplate({ dividerMarginY: Number(e.target.value) })}
                disabled={!templateConfig?.dividerEnabled}
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Section gap (px)</label>
              <input
                type="number"
                min="0"
                max="72"
                className="input mt-2"
                value={templateConfig?.sectionGap ?? 24}
                onChange={(e) => updateCustomTemplate({ sectionGap: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {assetPreview ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">{assetPreview.name}</p>
                <p className="text-xs text-slate-500">Reference asset</p>
              </div>
              <button type="button" onClick={clearAsset} className="btn-secondary">
                Remove
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {assetPreview.type === "application/pdf" ? (
                <iframe
                  title="Template reference preview"
                  src={assetPreview.url}
                  className="h-130 w-full"
                />
              ) : (
                // Blob URLs are used for local reference previews.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={assetPreview.url}
                  alt="Template reference preview"
                  className="max-h-130 w-full object-contain"
                />
              )}
            </div>
          </div>
        ) : null}
      </div>

      {exploreId ? (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <button
            type="button"
            aria-label="Close explore"
            onClick={closeExplore}
            className="absolute inset-0 bg-black/50"
          />
          <div className="relative mx-auto mt-8 w-[min(600px,calc(100vw-2rem))]">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Explore</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {builtInTemplates[exploreId]?.name || selectedName}
                  </p>
                </div>
                <button type="button" onClick={closeExplore} className="btn-secondary">
                  Close
                </button>
              </div>

              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="text-sm text-slate-600">Zoom</label>
                  <input
                    type="range"
                    min="0.50"
                    max="1"
                    step="0.01"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                  />
                  <span className="text-sm text-slate-600">{Math.round(zoom * 100)}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onTemplateChange?.(exploreId);
                    closeExplore();
                  }}
                  className="btn"
                >
                  Select
                </button>
              </div>

              <div className="h-[70vh] overflow-auto rounded-2xl border border-slate-200 bg-slate-50">
                <div className="p-3">
                  <FitResumePreview
                    templateId={exploreId}
                    templateConfig={templateConfig}
                    data={sampleResume}
                    zoom={zoom}
                    onZoomClamp={(next) => setZoom(next)}
                    frame="tight"
                    className="h-[68vh] w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
