"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import HeaderBar from "@/components/HeaderBar";
import ResumeEditor from "@/components/ResumeEditor";
import ResumePreview from "@/components/ResumePreview";
import FitResumePreview from "@/components/FitResumePreview";
import ATSChecker from "@/components/ATSChecker";
import ATSScoreMeter from "@/components/ATSScoreMeter";
import ResumeScoreAI from "@/components/ResumeScoreAI";
import TemplateGallery from "@/components/TemplateGallery";
import WorkspaceTabs from "@/components/WorkspaceTabs";
import { WorkspaceActionsProvider } from "@/components/workspace/WorkspaceActionsContext";
import TemplateDesignerPanel from "@/components/workspace/TemplateDesignerPanel";
import { createEmptyResume, mergeResumePatch, normalizeResume } from "@/lib/resume";
import { defaultCustomTemplate } from "@/components/templates/templateLibrary";
import { checkAccess, refreshAccessToken } from "@/lib/clientAuth";
import { buildWorkspaceStorageKey, setActiveWorkspaceKey } from "@/lib/workspaceStorage";
import { optimizeForOnePage } from "@/lib/resumeOptimize";

export default function ResumePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tokenUser, setTokenUser] = useState(null);
  const [storageKey, setStorageKey] = useState(null);
  const [previewDockOpen, setPreviewDockOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("edit");
  const [resume, setResume] = useState(createEmptyResume());
  const [templateId, setTemplateId] = useState("modern-1");
  const [templateConfig, setTemplateConfig] = useState(defaultCustomTemplate());
  const [draftHistory, setDraftHistory] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [tokenReady, setTokenReady] = useState(false);
  const [canvasZoom, setCanvasZoom] = useState(0.72);
  const [overlay, setOverlay] = useState(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [onePageMode, setOnePageMode] = useState(false);
  const contentRef = useRef(null);
  const exportMenuRef = useRef(null);

  const adjustZoom = (direction) => {
    setCanvasZoom((currentZoom) => {
      const delta = direction === "in" ? 0.08 : -0.08;
      const nextZoom = Math.round((currentZoom + delta) * 100) / 100;
      return Math.min(1.35, Math.max(0.35, nextZoom));
    });
  };

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setOverlay(null);
    setExportMenuOpen(false);
  };

  const openMobilePreview = () => {
    setOverlay("mobilePreview");
  };

  useEffect(() => {
    if (!contentRef.current) return;
    contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  useEffect(() => {
    if (!exportMenuOpen) return;

    const handlePointerDown = (event) => {
      if (!exportMenuRef.current?.contains(event.target)) {
        setExportMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [exportMenuOpen]);

  useEffect(() => {
    const ensureTokenAuth = async () => {
      // If NextAuth is present, we're good.
      if (status === "authenticated") {
        setTokenUser(null);
        setTokenReady(true);
        return;
      }

      if (status !== "unauthenticated") return;

      // Token-based auth path (email/password).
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
        router.replace("/login?callbackUrl=/resume");
      }
    };

    ensureTokenAuth();
  }, [router, status]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const userKey =
      session?.user?.id ||
      session?.user?.email ||
      tokenUser?.userId ||
      tokenUser?.email ||
      null;

    if (!userKey) return;

    const nextKey = buildWorkspaceStorageKey(userKey);
    setStorageKey(nextKey);
    setActiveWorkspaceKey(nextKey);
  }, [session?.user?.email, session?.user?.id, tokenUser?.email, tokenUser?.userId]);

  useEffect(() => {
    if (typeof window === "undefined" || !storageKey) return;

    setHydrated(false);
    setResume(createEmptyResume());
    setTemplateId("modern-1");
    setTemplateConfig(defaultCustomTemplate());
    setDraftHistory([]);
    setActiveTab("edit");
    setCanvasZoom(0.72);
    setPreviewDockOpen(true);
    setOverlay(null);

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setResume(normalizeResume(parsed.resume));
        setTemplateId(parsed.templateId || "modern-1");
        setTemplateConfig(parsed.templateConfig || defaultCustomTemplate());
        setDraftHistory(Array.isArray(parsed.history) ? parsed.history : []);
        setActiveTab(parsed.activeTab || "edit");
        if (typeof parsed?.canvasZoom === "number") setCanvasZoom(parsed.canvasZoom);
        if (typeof parsed?.ui?.previewDockOpen === "boolean") setPreviewDockOpen(parsed.ui.previewDockOpen);
      }
    } catch (error) {
      console.warn("Failed to restore workspace", error);
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined" || !storageKey) return;

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        resume,
        templateId,
        templateConfig,
        history: draftHistory,
        activeTab,
        canvasZoom,
        ui: { previewDockOpen },
      })
    );
  }, [
    activeTab,
    canvasZoom,
    draftHistory,
    hydrated,
    previewDockOpen,
    resume,
    storageKey,
    templateConfig,
    templateId,
  ]);

  if (status === "loading" || (!tokenReady && status === "unauthenticated") || (tokenReady && !storageKey)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading your workspace...
      </div>
    );
  }

  if (!session && status === "unauthenticated" && !tokenReady) {
    return null;
  }

  const handleSelectResume = (resumeData) => {
    if (!resumeData) return;

    const nextResume = resumeData.content ? resumeData.content : resumeData;
    setResume(normalizeResume(nextResume));

    if (resumeData.content) {
      setTemplateId(resumeData.templateId || "modern-1");
      setTemplateConfig(resumeData.templateConfig || defaultCustomTemplate());
    }
  };

  const handleSaveSnapshot = (nextHistory) => {
    setDraftHistory(nextHistory);
  };

  const handleRestoreVersion = (id) => {
    const snapshot = draftHistory.find((item) => item.id === id);
    if (!snapshot) return;

    setResume(normalizeResume(snapshot.resume));
    setTemplateId(snapshot.templateId || "modern-1");
    setTemplateConfig(snapshot.templateConfig || defaultCustomTemplate());
  };

  const handleExportPdf = () => {
    setExportMenuOpen(false);
    const qs = storageKey ? `?ws=${encodeURIComponent(storageKey)}` : "";
    window.open(`/resume/print${qs}`, "_blank", "noopener,noreferrer");
  };

  const handleExportDocx = async () => {
    setExportMenuOpen(false);
    try {
      const res = await fetch("/api/export/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "DOCX export failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(resume?.name || "resume").toString().trim() || "resume"}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert(error?.message || "DOCX export failed");
    }
  };

  return (
    <WorkspaceActionsProvider
      value={{
        openTab: handleTabChange,
        overlay,
        setOverlay,
      }}
    >
      <div className="min-h-screen bg-slate-100">
      <main className="relative z-10 min-h-screen overflow-hidden">
        <div className="flex h-full flex-col">
          <HeaderBar
            title="Resume workspace"
            subtitle="A calmer workspace for editing on desktop and mobile."
            navItems={[
              { href: "/", label: "Home" },
              { href: "/resume", label: "Resume", active: true },
            ]}
            primaryLabel="Manage Templates"
            onPrimaryAction={() => handleTabChange("templates")}
          />

          <div className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50/80 px-4 py-4 text-sm text-slate-600 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Workspace flow</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                    <span>Edit content</span>
                    <span className="hidden text-slate-300 sm:inline">•</span>
                    <span>Preview in real time</span>
                    <span className="hidden text-slate-300 sm:inline">•</span>
                    <span>Export when ready</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openMobilePreview}
                    className="btn-secondary px-4 py-2.5 lg:hidden"
                  >
                    Preview
                  </button>

                  {!previewDockOpen ? (
                    <button
                      type="button"
                      onClick={() => setPreviewDockOpen(true)}
                      className="btn-secondary hidden px-4 py-2.5 lg:inline-flex"
                    >
                      Show live preview
                    </button>
                  ) : null}

                  <div ref={exportMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setExportMenuOpen((open) => !open)}
                      aria-expanded={exportMenuOpen}
                      className="btn-secondary gap-2 px-4 py-2.5"
                    >
                      <span>Export</span>
                      <span aria-hidden="true" className={`text-xs transition ${exportMenuOpen ? "rotate-180" : ""}`}>
                        ▼
                      </span>
                    </button>

                    {exportMenuOpen ? (
                      <div className="absolute right-0 top-[calc(100%+0.6rem)] z-40 w-52 rounded-3xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                        <button
                          type="button"
                          onClick={handleExportPdf}
                          className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                        >
                          <span>Export PDF</span>
                          <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Print</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportDocx}
                          className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                        >
                          <span>Export DOCX</span>
                          <span className="text-xs uppercase tracking-[0.2em] text-slate-400">File</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-white/80 p-2 shadow-sm">
                <WorkspaceTabs activeTab={activeTab} onTabChange={handleTabChange} />
              </div>
            </div>
          </div>

          <div ref={contentRef} className="flex-1 px-3 pb-24 pt-3 sm:p-4 lg:p-6">

             {activeTab === "templates" ? (
              <div className="mx-auto max-w-6xl">
                <TemplateGallery
                  templateId={templateId}
                  onTemplateChange={setTemplateId}
                  templateConfig={templateConfig}
                  onTemplateConfigChange={setTemplateConfig}
                />
              </div>
            ) : null}

            
            {activeTab === "edit" ? (
              <div className="min-h-[calc(100vh-180px)] space-y-4 xl:space-y-0">
                {!previewDockOpen ? (
                  <div className="hidden items-center justify-end xl:flex">
                    <button type="button" onClick={() => setPreviewDockOpen(true)} className="btn-secondary">
                      Show live preview
                    </button>
                  </div>
                ) : null}

                {/* <div className="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]"> */}
                <div className="lg:grid lg:h-full lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-6">
                <div className="min-h-0 h-full overflow-y-auto pr-1">
                  <ResumeEditor
                    resume={resume}
                    onChange={setResume}
                    templateId={templateId}
                    templateConfig={templateConfig}
                    onSelectResume={handleSelectResume}
                    history={draftHistory}
                    onSaveSnapshot={handleSaveSnapshot}
                    onRestoreVersion={handleRestoreVersion}
                  />
                </div>

                <div
                  // className={`min-h-0 space-y-4 xl:sticky xl:top-6 xl:h-[calc(100vh-220px)] xl:overflow-y-auto ${
                  //   previewDockOpen ? "hidden xl:block" : "hidden"
                  // }`}
                  className={`min-h-0 lg:sticky lg:top-6 lg:h-[calc(100vh-220px)] flex flex-col ${
                    previewDockOpen ? "hidden lg:block" : "hidden"
                  }`}
                >
                  <div className="card flex min-h-[380px] w-full flex-col overflow-hidden border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.98))]">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Preview</p>
                        <h3 className="mt-1 text-xl font-semibold text-slate-900">Resume preview</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewDockOpen(false)}
                        className="btn-secondary hidden xl:inline-flex"
                      >
                        Hide
                      </button>
                    </div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500">Zoom</span>
                        <input
                          type="range"
                          min="0.35"
                          max="1.35"
                          step="0.01"
                          value={canvasZoom}
                          onChange={(e) => setCanvasZoom(Number(e.target.value))}
                          className="min-w-0 flex-1"
                        />
                        <span className="text-sm text-slate-600">{Math.round(canvasZoom * 100)}%</span>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setCanvasZoom(0.72)} className="btn-secondary">
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustZoom("in")}
                          className="btn-secondary"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustZoom("out")}
                          className="btn-secondary"
                        >
                          -
                        </button>
                      </div>
                    </div>
                    <div className="mb-4">
                      <ATSScoreMeter resume={resume} />
                    </div>
                    <div className="flex flex-1 items-center justify-center overflow-hidden">
                     <div className="flex h-full w-full max-w-[850px] items-center justify-center">
                      <ResumePreview
                        templateId={templateId}
                        templateConfig={templateConfig}
                        data={resume}
                        zoom={canvasZoom}
                        frame="tight"
                        className="h-full w-full"
                      />
                     </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-12px_30px_-22px_rgba(15,23,42,0.45)] backdrop-blur lg:hidden">
                <div className="mx-auto flex max-w-md items-center gap-3">
                  <button
                    type="button"
                    onClick={openMobilePreview}
                    className="btn flex-1 px-4 py-3"
                  >
                    Open preview
                  </button>
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600">
                    Export in menu
                  </div>
                </div>
              </div>

              {overlay === "mobilePreview" ? (
                <div className="fixed inset-0 z-50 md:hidden">
                  <button
                    type="button"
                    aria-label="Close preview"
                    className="absolute inset-0 bg-black/55"
                    onClick={() => setOverlay(null)}
                  />
                  <div className="relative flex h-full w-full items-end justify-center p-2">
                    <div className="flex h-[min(88vh,820px)] w-full max-w-xl flex-col overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-2xl">
                      <div className="border-b border-slate-200 bg-white px-4 py-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live preview</p>
                            <p className="mt-1 text-lg font-semibold text-slate-900">Preview</p>
                          </div>
                          <button type="button" onClick={() => setOverlay(null)} className="btn-secondary px-4 py-2">
                            Close
                          </button>
                        </div>

                        <div className="mt-4 flex flex-col gap-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500">Zoom</span>
                            <button type="button" onClick={() => adjustZoom("out")} className="btn-secondary px-3 py-2">
                              -
                            </button>
                            <input
                              type="range"
                              min="0.35"
                              max="1.35"
                              step="0.01"
                              value={canvasZoom}
                              onChange={(e) => setCanvasZoom(Number(e.target.value))}
                              className="min-w-0 flex-1"
                            />
                            <button type="button" onClick={() => adjustZoom("in")} className="btn-secondary px-3 py-2">
                              +
                            </button>
                          </div>
                          <div className="flex items-center justify-between text-sm text-slate-600">
                            <span>{Math.round(canvasZoom * 100)}%</span>
                            <span>Pinch and drag to inspect details</span>
                          </div>
                        </div>
                      </div>

                      <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-3">
                        <div className="mx-auto w-full max-w-max">
                          <FitResumePreview
                            templateId={templateId}
                            templateConfig={templateConfig}
                            data={resume}
                            zoom={canvasZoom}
                            capToFitOnMobile={false}
                            frame="tight"
                            className="min-h-full w-full overflow-auto"
                          />
                        </div>
                      </div>

                      <div className="border-t border-slate-200 bg-white p-3">
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={handleExportPdf} className="btn flex-1 px-4 py-3">
                            Export PDF
                          </button>
                          <button type="button" onClick={handleExportDocx} className="btn-secondary flex-1 px-4 py-3">
                            Export DOCX
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            ) : null}

            {activeTab === "preview" ? (
              <div className="mx-auto max-w-6xl">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-700">
                      Pages: {pageCount}
                    </span>
                  </div>
                  {pageCount > 1 && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={onePageMode}
                        onChange={(e) => setOnePageMode(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm font-medium text-slate-700">
                        Optimize for 1 page
                      </span>
                    </label>
                  )}
                </div>
                <FitResumePreview
                  templateId={templateId}
                  templateConfig={templateConfig}
                  data={onePageMode ? optimizeForOnePage(resume) : resume}
                  frame="tight"
                  onPageCountChange={setPageCount}
                />
              </div>
            ) : null}

            {activeTab === "ats" ? (
              <div className="mx-auto max-w-5xl space-y-6">
                <ResumeScoreAI resume={resume} />
                <ATSChecker
                  resume={resume}
                  updateResume={(newResume) => setResume((prev) => mergeResumePatch(prev, newResume))}
                />
              </div>
            ) : null}

            {activeTab === "designer" ? (
              <TemplateDesignerPanel
                templateId={templateId}
                onTemplateChange={setTemplateId}
                templateConfig={templateConfig}
                onTemplateConfigChange={setTemplateConfig}
              />
            ) : null}
          </div>
        </div>
      </main>
      </div>
    </WorkspaceActionsProvider>
  );
}
