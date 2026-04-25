// "use client";

// import { useEffect, useRef, useState } from "react";
// import { useRouter } from "next/navigation";
// import { useSession } from "next-auth/react";
// import HeaderBar from "@/components/HeaderBar";
// import ResumeEditor from "@/components/ResumeEditor";
// import ResumePreview from "@/components/ResumePreview";
// import ATSChecker from "@/components/ATSChecker";
// import ATSScoreMeter from "@/components/ATSScoreMeter";
// import ResumeScoreAI from "@/components/ResumeScoreAI";
// import TemplateGallery from "@/components/TemplateGallery";
// import WorkspaceTabs from "@/components/WorkspaceTabs";
// import { WorkspaceActionsProvider } from "@/components/workspace/WorkspaceActionsContext";
// import TemplateDesignerPanel from "@/components/workspace/TemplateDesignerPanel";
// import { createEmptyResume, normalizeResume } from "@/lib/resume";
// import { defaultCustomTemplate } from "@/components/templates/templateLibrary";
// import { checkAccess, refreshAccessToken } from "@/lib/clientAuth";
// import { buildWorkspaceStorageKey, setActiveWorkspaceKey } from "@/lib/workspaceStorage";

// export default function ResumePage() {
//   const { data: session, status } = useSession();
//   const router = useRouter();
//   const [tokenUser, setTokenUser] = useState(null);
//   const [storageKey, setStorageKey] = useState(null);
//   const [previewDockOpen, setPreviewDockOpen] = useState(true);
//   const [activeTab, setActiveTab] = useState("edit");
//   const [resume, setResume] = useState(createEmptyResume());
//   const [templateId, setTemplateId] = useState("modern-1");
//   const [templateConfig, setTemplateConfig] = useState(defaultCustomTemplate());
//   const [draftHistory, setDraftHistory] = useState([]);
//   const [hydrated, setHydrated] = useState(false);
//   const [tokenReady, setTokenReady] = useState(false);
//   const [canvasZoom, setCanvasZoom] = useState(0.72);
//   const [overlay, setOverlay] = useState(null);
//   const contentRef = useRef(null);

//   const handleTabChange = (nextTab) => {
//     setActiveTab(nextTab);
//     setOverlay(null);
//   };

//   const openMobilePreview = () => {
//     setOverlay("mobilePreview");
//   };

//   useEffect(() => {
//     if (!contentRef.current) return;
//     contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
//   }, [activeTab]);

//   useEffect(() => {
//     const ensureTokenAuth = async () => {
//       // If NextAuth is present, we're good.
//       if (status === "authenticated") {
//         setTokenUser(null);
//         setTokenReady(true);
//         return;
//       }

//       if (status !== "unauthenticated") return;

//       // Token-based auth path (email/password).
//       const user = await checkAccess();
//       if (user) {
//         setTokenUser(user);
//         setTokenReady(true);
//         return;
//       }

//       try {
//         await refreshAccessToken();
//         const refreshedUser = await checkAccess();
//         if (!refreshedUser) throw new Error("Unauthorized");
//         setTokenUser(refreshedUser);
//         setTokenReady(true);
//       } catch {
//         setTokenUser(null);
//         router.replace("/login?callbackUrl=/resume");
//       }
//     };

//     ensureTokenAuth();
//   }, [router, status]);

//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     const userKey =
//       session?.user?.id ||
//       session?.user?.email ||
//       tokenUser?.userId ||
//       tokenUser?.email ||
//       null;

//     if (!userKey) return;

//     const nextKey = buildWorkspaceStorageKey(userKey);
//     setStorageKey(nextKey);
//     setActiveWorkspaceKey(nextKey);
//   }, [session?.user?.email, session?.user?.id, tokenUser?.email, tokenUser?.userId]);

//   useEffect(() => {
//     if (typeof window === "undefined" || !storageKey) return;

//     setHydrated(false);
//     setResume(createEmptyResume());
//     setTemplateId("modern-1");
//     setTemplateConfig(defaultCustomTemplate());
//     setDraftHistory([]);
//     setActiveTab("edit");
//     setCanvasZoom(0.72);
//     setPreviewDockOpen(true);
//     setOverlay(null);

//     try {
//       const saved = window.localStorage.getItem(storageKey);
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         setResume(normalizeResume(parsed.resume));
//         setTemplateId(parsed.templateId || "modern-1");
//         setTemplateConfig(parsed.templateConfig || defaultCustomTemplate());
//         setDraftHistory(Array.isArray(parsed.history) ? parsed.history : []);
//         setActiveTab(parsed.activeTab || "edit");
//         if (typeof parsed?.canvasZoom === "number") setCanvasZoom(parsed.canvasZoom);
//         if (typeof parsed?.ui?.previewDockOpen === "boolean") setPreviewDockOpen(parsed.ui.previewDockOpen);
//       }
//     } catch (error) {
//       console.warn("Failed to restore workspace", error);
//     } finally {
//       setHydrated(true);
//     }
//   }, [storageKey]);

//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     const mq = window.matchMedia("(max-width: 767px)");
//     const handleChange = () => {
//       if (mq.matches) setSidebarOpen(false);
//     };

//     handleChange();

//     if (typeof mq.addEventListener === "function") {
//       mq.addEventListener("change", handleChange);
//       return () => mq.removeEventListener("change", handleChange);
//     }

//     mq.addListener(handleChange);
//     return () => mq.removeListener(handleChange);
//   }, []);

//   useEffect(() => {
//     if (!hydrated || typeof window === "undefined" || !storageKey) return;

//     window.localStorage.setItem(
//       storageKey,
//       JSON.stringify({
//         resume,
//         templateId,
//         templateConfig,
//         history: draftHistory,
//         activeTab,
//         canvasZoom,
//         ui: { previewDockOpen },
//       })
//     );
//   }, [
//     activeTab,
//     canvasZoom,
//     draftHistory,
//     hydrated,
//     previewDockOpen,
//     resume,
//     storageKey,
//     templateConfig,
//     templateId,
//   ]);

//   if (status === "loading" || (!tokenReady && status === "unauthenticated") || (tokenReady && !storageKey)) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
//         Loading your workspace...
//       </div>
//     );
//   }

//   if (!session && status === "unauthenticated" && !tokenReady) {
//     return null;
//   }

//   const handleSelectResume = (resumeData) => {
//     if (!resumeData) return;

//     const nextResume = resumeData.content ? resumeData.content : resumeData;
//     setResume(normalizeResume(nextResume));

//     if (resumeData.content) {
//       setTemplateId(resumeData.templateId || "modern-1");
//       setTemplateConfig(resumeData.templateConfig || defaultCustomTemplate());
//     }
//   };

//   const handleSaveSnapshot = (nextHistory) => {
//     setDraftHistory(nextHistory);
//   };

//   const handleRestoreVersion = (id) => {
//     const snapshot = draftHistory.find((item) => item.id === id);
//     if (!snapshot) return;

//     setResume(normalizeResume(snapshot.resume));
//     setTemplateId(snapshot.templateId || "modern-1");
//     setTemplateConfig(snapshot.templateConfig || defaultCustomTemplate());
//   };

//   const handleExportPdf = () => {
//     const qs = storageKey ? `?ws=${encodeURIComponent(storageKey)}` : "";
//     window.open(`/resume/print${qs}`, "_blank", "noopener,noreferrer");
//   };

//   const handleExportDocx = async () => {
//     try {
//       const res = await fetch("/api/export/docx", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ resume }),
//       });

//       if (!res.ok) {
//         const data = await res.json().catch(() => null);
//         throw new Error(data?.error || "DOCX export failed");
//       }

//       const blob = await res.blob();
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = `${(resume?.name || "resume").toString().trim() || "resume"}.docx`;
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error(error);
//       alert(error?.message || "DOCX export failed");
//     }
//   };

//   return (
//     <WorkspaceActionsProvider
//       value={{
//         openTab: handleTabChange,
//         sidebarOpen,
//         setSidebarOpen: setSidebarOpenSafe,
//         toggleSidebar,
//         overlay,
//         setOverlay,
//       }}
//     >
//       <div className="min-h-screen bg-slate-100 md:flex">
//       {/* {sidebarOpen ? (
//         <button
//           type="button"
//           aria-label="Close sidebar backdrop"
//           onClick={() => setSidebarOpenSafe(false)}
//           className="fixed inset-0 z-30 bg-black/40 md:hidden"
//         />
//       ) : null}

//       <AppSidebar
//         isOpen={sidebarOpen}
//         onToggle={toggleSidebar}
//         activeTab={activeTab}
//         onTabChange={handleTabChange}
//       /> */}

//       <main className="relative z-10 min-h-screen flex-1 overflow-hidden">
//         <div className="flex h-full flex-col">
//           <HeaderBar
//             title="Build, preview, and tune your resume"
//             subtitle="Save profiles, switch templates, and keep everything in one workspace."
//             navItems={[
//               { href: "/", label: "Home" },
//               { href: "/resume", label: "Resume", active: true },
//             ]}
//             primaryLabel="Manage Templates"
//             onPrimaryAction={() => handleTabChange("templates")}
//           />

//           <div className="border-b border-slate-200 bg-white px-6 py-4 text-sm text-slate-600">
//             <div className="flex flex-wrap items-center justify-between gap-4">
//               <div className="flex items-center gap-3">
//                 <span className="hidden md:inline">Focus mode for editing, previewing, and exporting.</span>
//               </div>

//               <div className="flex flex-wrap items-center gap-2">
//                 <button type="button" onClick={handleExportDocx} className="btn-secondary">
//                   Export DOCX
//                 </button>
//                 <button type="button" onClick={handleExportPdf} className="btn-secondary">
//                   Export PDF
//                 </button>
//               </div>
//             </div>

//             <div className={`mt-4 ${sidebarOpen ? "md:hidden" : ""}`}>
//               <WorkspaceTabs activeTab={activeTab} onTabChange={handleTabChange} />
//             </div>
//           </div>

//           <div ref={contentRef} className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
//             {activeTab === "edit" ? (
//               <div className="min-h-[calc(100vh-180px)] space-y-4 xl:space-y-0">
//                 {!previewDockOpen ? (
//                   <div className="hidden items-center justify-end xl:flex">
//                     <button type="button" onClick={() => setPreviewDockOpen(true)} className="btn-secondary">
//                       Show live preview
//                     </button>
//                   </div>
//                 ) : null}

//                 <div className="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
//                 <div className="min-h-0 overflow-y-auto pr-1">
//                   <ResumeEditor
//                     resume={resume}
//                     onChange={setResume}
//                     templateId={templateId}
//                     templateConfig={templateConfig}
//                     onSelectResume={handleSelectResume}
//                     history={draftHistory}
//                     onSaveSnapshot={handleSaveSnapshot}
//                     onRestoreVersion={handleRestoreVersion}
//                   />
//                 </div>

//                 <div
//                   className={`min-h-0 space-y-4 xl:sticky xl:top-6 xl:h-[calc(100vh-220px)] xl:overflow-y-auto ${
//                     previewDockOpen ? "hidden xl:block" : "hidden"
//                   }`}
//                 >
//                   <div className="card">
//                     <div className="mb-4 flex items-center justify-between gap-3">
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live Canvas</p>
//                         <h3 className="mt-1 text-xl font-semibold text-slate-900">Preview and export</h3>
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() => setPreviewDockOpen(false)}
//                         className="btn-secondary hidden xl:inline-flex"
//                       >
//                         Hide
//                       </button>
//                     </div>
//                     <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
//                       <div className="flex items-center gap-3">
//                         <span className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500">Zoom</span>
//                         <input
//                           type="range"
//                           min="0.4"
//                           max="1.2"
//                           step="0.01"
//                           value={canvasZoom}
//                           onChange={(e) => setCanvasZoom(Number(e.target.value))}
//                         />
//                         <span className="text-sm text-slate-600">{Math.round(canvasZoom * 100)}%</span>
//                       </div>
//                       <div className="flex gap-2">
//                         <button type="button" onClick={() => setCanvasZoom(0.72)} className="btn-secondary">
//                           Reset
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setCanvasZoom((z) => Math.min(1.2, Math.round((z + 0.08) * 100) / 100))}
//                           className="btn-secondary"
//                         >
//                           +
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setCanvasZoom((z) => Math.max(0.4, Math.round((z - 0.08) * 100) / 100))}
//                           className="btn-secondary"
//                         >
//                           -
//                         </button>
//                       </div>
//                     </div>
//                     <div className="mb-4">
//                       <ATSScoreMeter resume={resume} />
//                     </div>
//                     <ResumePreview
//                       templateId={templateId}
//                       templateConfig={templateConfig}
//                       data={resume}
//                       zoom={canvasZoom}
//                       frame="tight"
//                       className="max-h-[70vh] sm:max-h-none"
//                     />
//                   </div>
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 onClick={openMobilePreview}
//                 className="fixed bottom-6 right-6 z-40 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/30 transition hover:bg-slate-900 md:hidden"
//               >
//                 Preview
//               </button>

//               {overlay === "mobilePreview" ? (
//                 <div className="fixed inset-0 z-50 md:hidden">
//                   <button
//                     type="button"
//                     aria-label="Close preview"
//                     className="absolute inset-0 bg-black/55"
//                     onClick={() => setOverlay(null)}
//                   />
//                   <div className="relative mx-auto mt-6 w-[min(980px,calc(100vw-1.25rem))]">
//                     <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl">
//                       <div className="flex items-center justify-between gap-3">
//                         <div>
//                           <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live preview</p>
//                           <p className="mt-1 text-lg font-semibold text-slate-900">Canvas</p>
//                         </div>
//                         <button type="button" onClick={() => setOverlay(null)} className="btn-secondary px-4 py-2">
//                           Close
//                         </button>
//                       </div>

//                       <div className="mt-4 flex items-center justify-between gap-3">
//                         <div className="flex items-center gap-3">
//                           <span className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500">Zoom</span>
//                           <input
//                             type="range"
//                             min="0.35"
//                             max="1.05"
//                             step="0.01"
//                             value={canvasZoom}
//                             onChange={(e) => setCanvasZoom(Number(e.target.value))}
//                           />
//                           <span className="text-sm text-slate-600">{Math.round(canvasZoom * 100)}%</span>
//                         </div>
//                         <button type="button" onClick={handleExportPdf} className="btn-secondary px-4 py-2">
//                           Export
//                         </button>
//                       </div>

//                       <div className="mt-4">
//                         <ResumePreview
//                           templateId={templateId}
//                           templateConfig={templateConfig}
//                           data={resume}
//                           zoom={canvasZoom}
//                           frame="tight"
//                           className="h-[72vh] w-full"
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ) : null}
//               </div>
//             ) : null}

//             {activeTab === "preview" ? (
//               <div className="mx-auto max-w-6xl">
//                 <ResumePreview templateId={templateId} templateConfig={templateConfig} data={resume} frame="tight" />
//               </div>
//             ) : null}

//             {activeTab === "ats" ? (
//               <div className="mx-auto max-w-5xl space-y-6">
//                 <ResumeScoreAI resume={resume} />
//                 <ATSChecker resume={resume} />
//               </div>
//             ) : null}

//             {activeTab === "templates" ? (
//               <div className="mx-auto max-w-6xl">
//                 <TemplateGallery
//                   templateId={templateId}
//                   onTemplateChange={setTemplateId}
//                   templateConfig={templateConfig}
//                   onTemplateConfigChange={setTemplateConfig}
//                 />
//               </div>
//             ) : null}
//           </div>
//         </div>
//       </main>
//       </div>
//     </WorkspaceActionsProvider>
//   );
// }
