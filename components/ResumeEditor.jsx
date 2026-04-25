"use client";

import { useEffect, useState } from "react";
import AIChatBox from "./AIChatBox";
import ResumeList from "./ResumeList";
import { normalizeResume, resumeToPayload, normalizeSkills, moveItem, cloneResume } from "@/lib/resume";
import { authFetch } from "@/lib/clientAuth";
import { builtInTemplates } from "./templates/templateLibrary";
import { useWorkspaceActions } from "@/components/workspace/WorkspaceActionsContext";
import { sanitizeTemplateConfig } from "@/lib/templateConfig";

function SectionCard({ title, children, action }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{title}</h3>
        {action}
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

const SECTION_LABELS = {
  summary: "Summary",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
};

export default function ResumeEditor({
  resume,
  onChange,
  templateId,
  templateConfig,
  onSave,
  onSelectResume,
  history = [],
  onRestoreVersion,
  onSaveSnapshot,
}) {
  const [saving, setSaving] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draggingSection, setDraggingSection] = useState(null);
  const [workspaceToolsOpen, setWorkspaceToolsOpen] = useState(false);
  const workspaceActions = useWorkspaceActions();

  const currentResume = normalizeResume(resume);
  const hasHistory = history.length > 0;

  const updateResume = (patch) => {
    const next = typeof patch === "function" ? patch(currentResume) : { ...currentResume, ...patch };
    onChange?.(next);
  };

  const updateNestedArray = (key, index, field, value) => {
    const next = [...currentResume[key]];
    next[index] = { ...next[index], [field]: value };
    updateResume({ [key]: next });
  };

  const addItem = (key, item) => {
    updateResume({ [key]: [...currentResume[key], item] });
  };

  const removeItem = (key, index) => {
    updateResume({ [key]: currentResume[key].filter((_, itemIndex) => itemIndex !== index) });
  };

  const moveListItem = (key, fromIndex, direction) => {
    const nextIndex = fromIndex + direction;
    updateResume({ [key]: moveItem(currentResume[key], fromIndex, nextIndex) });
  };

  const moveSection = (fromSection, toSection) => {
    const currentOrder = currentResume.sectionOrder || [];
    const fromIndex = currentOrder.indexOf(fromSection);
    const toIndex = currentOrder.indexOf(toSection);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

    updateResume({ sectionOrder: moveItem(currentOrder, fromIndex, toIndex) });
  };

  // const handleAIGenerate = (data) => {
  //   updateResume({
  //     ...data,
  //     skills: normalizeSkills(data.skills),
  //     experience: Array.isArray(data.experience) ? data.experience : [],
  //     projects: Array.isArray(data.projects) ? data.projects : [],
  //     education: Array.isArray(data.education) ? data.education : [],
  //   });
  // };

  const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      return isNaN(d.getTime()) ? "" : d.toISOString().split("T")[0];
    };

      const mapDates = (arr) =>
        arr.map((item) => ({
          ...item,
          start: item.start || item.startDate || "",
          end: item.isCurrent ? "" : item.end || item.endDate || "",
          isCurrent: !!item.isCurrent,
        }));

    const handleAIGenerate = (data) => {
      updateResume({
        ...data,
        skills: normalizeSkills(data.skills),

        experience: Array.isArray(data.experience)
          ? mapDates(data.experience)
          : [],

        projects: Array.isArray(data.projects)
          ? mapDates(data.projects)
          : [],

        education: Array.isArray(data.education)
          ? mapDates(data.education)
          : [],
      });
    };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authFetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentResume.name ? `${currentResume.name}'s Resume` : "My Resume",
          templateId,
          templateConfig: templateId === "custom" ? sanitizeTemplateConfig(templateConfig) : null,
          content: resumeToPayload(currentResume),
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to save resume");
      }

      onSave?.(data.data);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (currentResume.name && !draftName) {
      setDraftName(`${currentResume.name} draft`);
    }
  }, [currentResume.name, draftName]);

  const sectionOrder = currentResume.sectionOrder || ["summary", "skills", "experience", "projects", "education"];
  const templateLabel =
    builtInTemplates?.[templateId]?.name ||
    (templateId === "custom" ? templateConfig?.name || "Custom template" : "Template");

  return (
    <div className="space-y-6">
      <AIChatBox onGenerate={handleAIGenerate} />

      <SectionCard title="Section Timeline">
        <p className="text-sm text-slate-600">Drag to reorder sections.</p>
        <div className="flex flex-wrap gap-2">
          {sectionOrder.map((section) => (
            <button
              key={section}
              type="button"
              draggable
              onDragStart={() => setDraggingSection(section)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (draggingSection) {
                  moveSection(draggingSection, section);
                }
                setDraggingSection(null);
              }}
              onDragEnd={() => setDraggingSection(null)}
              className="cursor-grab rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-violet-400 hover:bg-violet-50"
            >
              {SECTION_LABELS[section] || section}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => updateResume({ sectionOrder: ["summary", "skills", "experience", "projects", "education"] })}
        >
          Reset order
        </button>
      </SectionCard>

      <SectionCard title="Profile">
        <input name="name" placeholder="Full name" value={currentResume.name} onChange={(e) => updateResume({ name: e.target.value })} className="input" />
        <input name="headline" placeholder="Headline" value={currentResume.headline} onChange={(e) => updateResume({ headline: e.target.value })} className="input" />
        <input name="email" placeholder="Email" value={currentResume.email} onChange={(e) => updateResume({ email: e.target.value })} className="input" />
        <input name="phone" placeholder="Phone" value={currentResume.phone} onChange={(e) => updateResume({ phone: e.target.value })} className="input" />
        <input name="location" placeholder="Location" value={currentResume.location} onChange={(e) => updateResume({ location: e.target.value })} className="input" />
        <input name="website" placeholder="Website" value={currentResume.website} onChange={(e) => updateResume({ website: e.target.value })} className="input" />
        <input name="linkedin" placeholder="LinkedIn" value={currentResume.linkedin} onChange={(e) => updateResume({ linkedin: e.target.value })} className="input" />
        <textarea name="summary" placeholder="Summary" value={currentResume.summary} onChange={(e) => updateResume({ summary: e.target.value })} className="input min-h-28" />
        <button
          type="button"
          onClick={async () => {
            const response = await fetch("/api/ai/improve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: currentResume.summary }),
            });
            const data = await response.json();
            if (data.success) updateResume({ summary: data.data });
          }}
          className="btn-ai"
        >
          Improve summary
        </button>
      </SectionCard>

      <SectionCard title="Skills">
        <textarea
          placeholder="Skills separated by commas"
          value={currentResume.skills.join(", ")}
          onChange={(e) => updateResume({ skills: normalizeSkills(e.target.value) })}
          className="input min-h-24"
        />
      </SectionCard>

      <SectionCard
        title="Experience"
        action={<button type="button" onClick={() => addItem("experience", {
           title: "", 
           company: "",
           description: "", 
           start: "",
           end: "",
           isCurrent: false,  
          })} className="btn-secondary">+ Add</button>}
      >
        {currentResume.experience.length === 0 ? (<p className="text-sm text-slate-500">No entries yet.</p>) : null}
        {currentResume.experience.map((exp, index) => (
          <div key={`${exp.title || "exp"}-${index}`} className="rounded-2xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-700">Item {index + 1}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => moveListItem("experience", index, -1)} disabled={index === 0} className="btn-secondary px-3 py-2">Up</button>
                <button type="button" onClick={() => moveListItem("experience", index, 1)} disabled={index === currentResume.experience.length - 1} className="btn-secondary px-3 py-2">Down</button>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input placeholder="Title" value={exp.title || ""} onChange={(e) => updateNestedArray("experience", index, "title", e.target.value)} className="input" />
              <input placeholder="Company" value={exp.company || ""} onChange={(e) => updateNestedArray("experience", index, "company", e.target.value)} className="input" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="date"
                value={formatDate(exp.start)}
                onChange={(e) =>
                  updateNestedArray("experience", index, "start", e.target.value)
                }
                className="input"
              />

              {!exp.isCurrent && (
                <input
                  type="date"
                  value={formatDate(exp.end)}
                  onChange={(e) =>
                    updateNestedArray("experience", index, "end", e.target.value)
                  }
                  className="input"
                />
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={exp.isCurrent || false}
                onChange={(e) =>
                  updateNestedArray("experience", index, "isCurrent", e.target.checked)
                }
              />
              Currently Working
            </label>
            <textarea placeholder="Description" value={exp.description || ""} onChange={(e) => updateNestedArray("experience", index, "description", e.target.value)} className="input min-h-28" />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const response = await fetch("/api/ai/improve", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: exp.description }),
                  });
                  const data = await response.json();
                  if (data.success) updateNestedArray("experience", index, "description", data.data);
                }}
                className="btn-ai"
              >
                Improve
              </button>
              <button type="button" onClick={() => removeItem("experience", index)} className="btn-secondary">Remove</button>
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Projects"
        action={<button type="button" onClick={() => addItem("projects", { 
          name: "", 
          description: "",
          start: "",
          end: "",
          isCurrent: false, 
        })} className="btn-secondary">+ Add</button>}
      >
        {currentResume.projects.length === 0 ? <p className="text-sm text-slate-500">No entries yet.</p> : null}
        {currentResume.projects.map((project, index) => (
          <div key={`${project.name || "project"}-${index}`} className="rounded-2xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-700">Item {index + 1}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => moveListItem("projects", index, -1)} disabled={index === 0} className="btn-secondary px-3 py-2">Up</button>
                <button type="button" onClick={() => moveListItem("projects", index, 1)} disabled={index === currentResume.projects.length - 1} className="btn-secondary px-3 py-2">Down</button>
              </div>
            </div>
            <input placeholder="Project name" value={project.name || ""} onChange={(e) => updateNestedArray("projects", index, "name", e.target.value)} className="input" />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="date"
                value={formatDate(project.start)}
                onChange={(e) =>
                  updateNestedArray("projects", index, "start", e.target.value)
                }
                className="input"
              />

              {!project.isCurrent && (
                <input
                  type="date"
                  value={formatDate(project.end)}
                  onChange={(e) =>
                    updateNestedArray("projects", index, "end", e.target.value)
                  }
                  className="input"
                />
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={project.isCurrent || false}
                onChange={(e) =>
                  updateNestedArray("projects", index, "isCurrent", e.target.checked)
                }
              />
              Currently Pursuing
            </label>
            <textarea placeholder="Description" value={project.description || ""} onChange={(e) => updateNestedArray("projects", index, "description", e.target.value)} className="input min-h-28" />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const response = await fetch("/api/ai/improve", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: project.description }),
                  });
                  const data = await response.json();
                  if (data.success) updateNestedArray("projects", index, "description", data.data);
                }}
                className="btn-ai"
              >
                Improve
              </button>
              <button type="button" onClick={() => removeItem("projects", index)} className="btn-secondary">Remove</button>
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Education"
        action={<button type="button" onClick={() => addItem("education", { 
          school: "", 
          degree: "", 
          field: "", 
          description: "",
          start: "",
          end: "",
          isCurrent: false,
         })} className="btn-secondary">+ Add</button>}
      >
        {currentResume.education.map((education, index) => (
          <div key={index} className="rounded-2xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-700">Item {index + 1}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => moveListItem("education", index, -1)} disabled={index === 0} className="btn-secondary px-3 py-2">Up</button>
                <button type="button" onClick={() => moveListItem("education", index, 1)} disabled={index === currentResume.education.length - 1} className="btn-secondary px-3 py-2">Down</button>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input placeholder="School" value={education.school || ""} onChange={(e) => updateNestedArray("education", index, "school", e.target.value)} className="input" />
              <input placeholder="Degree" value={education.degree || ""} onChange={(e) => updateNestedArray("education", index, "degree", e.target.value)} className="input" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="date"
                value={formatDate(education.start)}
                onChange={(e) =>
                  updateNestedArray("education", index, "start", e.target.value)
                }
                className="input"
              />

              {!education.isCurrent && (
                <input
                  type="date"
                  value={formatDate(education.end)}
                  onChange={(e) =>
                    updateNestedArray("education", index, "end", e.target.value)
                  }
                  className="input"
                />
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={education.isCurrent || false}
                onChange={(e) =>
                  updateNestedArray("education", index, "isCurrent", e.target.checked)
                }
              />
              Currently Studying
            </label>
            <input placeholder="Field of study" value={education.field || ""} onChange={(e) => updateNestedArray("education", index, "field", e.target.value)} className="input" />
            <textarea placeholder="Description" value={education.description || ""} onChange={(e) => updateNestedArray("education", index, "description", e.target.value)} className="input min-h-24" />
            <button type="button" onClick={() => removeItem("education", index)} className="btn-secondary">Remove</button>

            <button
              type="button"
              onClick={async () => {
                const response = await fetch("/api/ai/improve", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ text: education.description }),
                });
                const data = await response.json();
                if (data.success) updateNestedArray("education", index, "description", data.data);
              }}
              className="btn-ai"
            >
              Improve
            </button>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Template"
        action={
          <button type="button" onClick={() => workspaceActions?.openTab?.("templates")} className="btn-secondary">
            Manage templates
          </button>
        }
      >
        <p className="text-sm text-slate-600">
          Current: <span className="font-medium text-slate-900">{templateLabel}</span>
        </p>
        <p className="text-xs text-slate-500">Manage this in the Templates tab.</p>
      </SectionCard>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleSave} className="btn" disabled={saving}>
          {saving ? "Saving..." : "Save resume"}
        </button>

        <button type="button" onClick={() => onSelectResume?.(normalizeResume(currentResume))} className="btn-secondary">
          Refresh preview
        </button>
      </div>

      <SectionCard
        title="Workspace Tools"
        action={
          <button type="button" onClick={() => setWorkspaceToolsOpen((v) => !v)} className="btn-secondary">
            {workspaceToolsOpen ? "Hide" : "Show"}
          </button>
        }
      >
        {workspaceToolsOpen ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900">Draft history</p>
                <button
                  type="button"
                  onClick={() => {
                    const snapshot = {
                      id: Date.now().toString(),
                      label: draftName || "Untitled draft",
                      updatedAt: new Date().toISOString(),
                      resume: cloneResume(currentResume),
                      templateId,
                      templateConfig,
                    };
                    const nextHistory = [snapshot, ...history].slice(0, 10);
                    onSaveSnapshot?.(nextHistory);
                  }}
                  className="btn-secondary"
                >
                  Save snapshot
                </button>
              </div>

              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Label this snapshot"
                className="input"
              />

              {hasHistory ? (
                <div className="space-y-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onRestoreVersion?.(item.id)}
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100"
                    >
                      <span className="text-sm font-medium text-slate-900">{item.label}</span>
                      <span className="text-xs text-slate-500">{new Date(item.updatedAt).toLocaleString()}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No saved snapshots yet.</p>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Saved resumes</p>
              <ResumeList onSelect={onSelectResume} />
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Open to manage snapshots and saved resumes.</p>
        )}
      </SectionCard>
    </div>
  );
}
