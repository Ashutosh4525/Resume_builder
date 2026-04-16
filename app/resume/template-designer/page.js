"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import FitResumePreview from "@/components/FitResumePreview";
import SiteHeader from "@/components/SiteHeader";
import { defaultCustomTemplate } from "@/components/templates/templateLibrary";
import { sanitizeTemplateConfig } from "@/lib/templateConfig";
import { checkAccess, refreshAccessToken } from "@/lib/clientAuth";
import { buildWorkspaceStorageKey, getActiveWorkspaceKey, setActiveWorkspaceKey } from "@/lib/workspaceStorage";

const sampleResume = {
  name: "Demo Candidate",
  headline: "Full Stack Developer",
  email: "demo@example.com",
  phone: "+1 (555) 123-4567",
  location: "United States",
  website: "portfolio.example",
  linkedin: "linkedin.com/in/demo",
  summary:
    "Product-focused engineer who ships clean UI, reliable APIs, and measurable improvements.",
  skills: ["Next.js", "React", "Node.js", "Tailwind CSS", "MongoDB", "Testing"],
  experience: [
    {
      title: "Software Engineer",
      company: "Studio Labs",
      description:
        "Built responsive dashboards, improved design systems, and shipped a polished builder workflow.",
    },
  ],
  projects: [
    {
      name: "Resume Builder",
      description:
        "Designed a resume workflow with templates, previews, ATS analysis, and export features.",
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

export default function TemplateDesignerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tokenUser, setTokenUser] = useState(null);
  const [tokenReady, setTokenReady] = useState(false);

  const [storageKey, setStorageKey] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const [config, setConfig] = useState(defaultCustomTemplate());
  const [zoom, setZoom] = useState(0.78);
  const [previewOpen, setPreviewOpen] = useState(true);

  const referenceAsset = config?.referenceAsset || null;
  const canExportReference =
    referenceAsset?.type?.startsWith?.("image/") &&
    typeof referenceAsset?.url === "string" &&
    referenceAsset.url.startsWith("data:");

  useEffect(() => {
    const ensureTokenAuth = async () => {
      if (status === "authenticated") {
        setTokenUser(null);
        setTokenReady(true);
        return;
      }

      if (status !== "unauthenticated") return;

      const user = await checkAccess();
      if (user) {
        setTokenUser(user);
        setTokenReady(true);
        return;
      }

      try {
        await refreshAccessToken();
        const refreshedUser = await checkAccess();
        if (!refreshedUser) throw new Error("Unauthorized");
        setTokenUser(refreshedUser);
        setTokenReady(true);
      } catch {
        setTokenUser(null);
        router.replace("/login?callbackUrl=/resume/template-designer");
      }
    };

    ensureTokenAuth();
  }, [router, status]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const wsParam = searchParams?.get("ws");
    if (wsParam) {
      setStorageKey(wsParam);
      setActiveWorkspaceKey(wsParam);
      return;
    }

    const active = getActiveWorkspaceKey();
    if (active) {
      setStorageKey(active);
      return;
    }

    const userKey =
      session?.user?.id ||
      session?.user?.email ||
      tokenUser?.userId ||
      tokenUser?.email ||
      null;

    const fallbackKey = buildWorkspaceStorageKey(userKey || "");
    setStorageKey(fallbackKey);
    setActiveWorkspaceKey(fallbackKey);
  }, [searchParams, session?.user?.email, session?.user?.id, tokenUser?.email, tokenUser?.userId]);

  useEffect(() => {
    if (typeof window === "undefined" || !storageKey) return;
    setHydrated(false);

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const fromWorkspace = parsed?.templateConfig || null;
        if (fromWorkspace) {
          setConfig(sanitizeTemplateConfig(fromWorkspace, { keepReferenceAsset: true }));
        }
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined" || !storageKey) return;

    try {
      const saved = window.localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : {};
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          ...parsed,
          templateId: "custom",
          templateConfig: sanitizeTemplateConfig(config, { keepReferenceAsset: true }),
        })
      );
    } catch {
      // ignore
    }
  }, [config, hydrated, storageKey]);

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

  const updateConfig = (patch) => {
    setConfig((current) =>
      sanitizeTemplateConfig({ ...(current || defaultCustomTemplate()), ...(patch || {}) }, { keepReferenceAsset: true })
    );
  };

  const exportJson = ({ includeReference = false } = {}) => {
    const blob = new Blob(
      [
        JSON.stringify(
          sanitizeTemplateConfig(config, { keepReferenceAsset: includeReference && canExportReference }),
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = (config?.name || "custom-template")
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
      setConfig(sanitizeTemplateConfig(parsed, { keepReferenceAsset: true }));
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

    updateConfig({
      name: config?.name ? config.name : `Custom (${file.name.replace(/\.[^.]+$/, "")})`,
      referenceAsset: { name: file.name, type: file.type, url },
    });
    event.target.value = "";
  };

  const clearReference = () => {
    if (referenceAsset?.type === "application/pdf" && typeof referenceAsset?.url === "string" && referenceAsset.url.startsWith("blob:")) {
      URL.revokeObjectURL(referenceAsset.url);
    }
    updateConfig({ referenceAsset: null });
  };

  const computedPreviewConfig = useMemo(() => {
    return sanitizeTemplateConfig(config, { keepReferenceAsset: true });
  }, [config]);

  const isLoading =
    status === "loading" || (!tokenReady && status === "unauthenticated") || (tokenReady && !storageKey);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading template designer...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7ed_0%,#f8fafc_35%,#eef2ff_100%)] text-slate-900">
      <SiteHeader ctaLabel="Back to Resume" ctaHref="/resume" showAuthActions />
      <div classname="min-h-[calc(100vh-180px)] space-y-4 xl:space-y-0">
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Template Designer</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Craft your custom template</h1>
            <p className="mt-2 text-sm text-slate-600">
              Changes auto-save into your current workspace and show up in the Resume page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/resume" className="btn-secondary">
              Back
            </Link>
            <button type="button" onClick={() => exportJson()} className="btn-secondary">
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => exportJson({ includeReference: true })}
              className="btn-secondary"
              disabled={!canExportReference}
              title={canExportReference ? "Includes image reference as a data URL" : "Upload an image reference to enable"}
            >
              Export + reference
            </button>
            <label className="btn">
              Import JSON
              <input type="file" accept="application/json,.json" onChange={importJson} className="hidden" />
            </label>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
          <section className="space-y-6">
            <div className="card">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Basics</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Name</label>
                  <input
                    value={config?.name || ""}
                    onChange={(e) => updateConfig({ name: e.target.value })}
                    className="input mt-2"
                    placeholder="Custom Import"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Layout</label>
                  <select
                    value={config?.layout || "single"}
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
                  value={config?.description || ""}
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
                  { key: "accent", label: "Accent" },
                  { key: "surface", label: "Surface" },
                  { key: "text", label: "Text" },
                  { key: "muted", label: "Muted" },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="block text-sm font-medium text-slate-700">{item.label}</label>
                    <input
                      type="color"
                      className="mt-2 h-10 w-full rounded-2xl border border-slate-200 bg-white px-2"
                      value={config?.[item.key] || "#111827"}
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
                    value={config?.headerAlign || "left"}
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
                    value={config?.sectionTitleStyle || "plain"}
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
                    value={config?.sectionTitlePlacement || "start"}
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
                  value={config?.sectionGap ?? 24}
                  onChange={(e) => updateConfig({ sectionGap: clampNumber(e.target.value, { min: 0, max: 72, fallback: 24 }) })}
                />
              </div>
            </div>

            <div className="card">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Dividers</p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(config?.dividerEnabled)}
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
                    value={config?.dividerColor || "#e5e7eb"}
                    onChange={(e) => updateConfig({ dividerColor: e.target.value })}
                    disabled={!config?.dividerEnabled}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Thickness</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className="input mt-2"
                    value={config?.dividerThickness ?? 1}
                    onChange={(e) =>
                      updateConfig({
                        dividerThickness: clampNumber(e.target.value, { min: 1, max: 8, fallback: 1 }),
                      })
                    }
                    disabled={!config?.dividerEnabled}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Margin Y</label>
                  <input
                    type="number"
                    min="0"
                    max="48"
                    className="input mt-2"
                    value={config?.dividerMarginY ?? 12}
                    onChange={(e) =>
                      updateConfig({
                        dividerMarginY: clampNumber(e.target.value, { min: 0, max: 48, fallback: 12 }),
                      })
                    }
                    disabled={!config?.dividerEnabled}
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Reference</p>
              <p className="mt-2 text-sm text-slate-600">
                Upload an image or PDF as a visual reference. This page does not auto-convert it into JSON, but you can keep
                it beside your live preview.
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Upload reference</label>
                  <input type="file" accept="image/*,application/pdf" onChange={uploadReference} className="input mt-2 py-2" />
                  <p className="mt-2 text-xs text-slate-500">Tip: upload an image if you want “Export + reference”.</p>
                </div>
                <div className="flex items-end justify-end">
                  <button type="button" onClick={() => setConfig(defaultCustomTemplate())} className="btn-secondary">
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
          </section>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:h-[calc(100vh-6rem)] lg:overflow-hidden">
            <div className="card">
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
                  <div className="mt-4">
                    <FitResumePreview
                      templateId="custom"
                      templateConfig={computedPreviewConfig}
                      data={sampleResume}
                      zoom={zoom}
                      onZoomClamp={(next) => setZoom(next)}
                      frame="tight"
                      className="h-[72vh] w-full"
                    />
                  </div>
                </>
              ) : (
                <p className="mt-4 text-sm text-slate-600">
                  Hide preview while you focus on controls. Your changes still save.
                </p>
              )}
            </div>
          </aside>
          </div>
          </main>
        </div>
      
    </div>
  );
}
