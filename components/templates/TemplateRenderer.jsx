import { normalizeResume } from "@/lib/resume";
import { getTemplateDefinition } from "./templateLibrary";

const DEFAULT_ORDER = ["summary", "skills", "experience", "projects", "education"];

function placementToJustify(placement) {
  if (placement === "center") return "center";
  if (placement === "end") return "flex-end";
  return "flex-start";
}

function SectionTitle({ children, accent, style = "plain", placement = "start", marginTop = 24 }) {
  if (style === "line") {
    const justifyContent = placementToJustify(placement);
    const showLeft = placement !== "start";
    const showRight = placement !== "end";

    return (
      <div className="flex items-center gap-3" style={{ marginTop, justifyContent }}>
        {showLeft ? <div className="h-px flex-1 bg-slate-200" /> : null}
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
          {children}
        </h2>
        {showRight ? <div className="h-px flex-1 bg-slate-200" /> : null}
      </div>
    );
  }

  return (
    <h2 className="text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: accent, marginTop }}>
      {children}
    </h2>
  );
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function formatDateRange(item) {
  const start = formatDate(item?.start);
  const end = item?.isCurrent ? "Present" : formatDate(item?.end);
  return [start, end].filter(Boolean).join(" - ");
}

function toBullets(item) {
  if (Array.isArray(item?.points) && item.points.length) {
    return item.points.map((point) => point?.toString().trim()).filter(Boolean).slice(0, 3);
  }

  if (typeof item?.description !== "string") return [];

  return item.description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function ContactLine({ data, muted, align = "left" }) {
  const items = [data.email, data.phone, data.location, data.website, data.linkedin].filter(Boolean);
  if (!items.length) return null;

  const justify =
    align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start";

  return (
    <div className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs ${justify}`} style={{ color: muted }}>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

function Skills({ skills, accent }) {
  if (!skills.length) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill}
          className="rounded-full px-3 py-1 text-xs font-medium"
          style={{ backgroundColor: `${accent}14`, color: accent }}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}

function ExperienceList({ items, muted }) {
  if (!items.length) return null;

  return (
    <div className="mt-3 space-y-4">
      {items.map((item, index) => (
        <div key={`${item.title || "exp"}-${index}`} className="resume-item">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-slate-900">
              {item.title || "Role"}{item.company ? ` - ${item.company}` : ""}
            </p>
            <p className="text-xs" style={{ color: muted }}>
              {formatDateRange(item)}
            </p>
          </div>
          {toBullets(item).length ? (
            <ul className="mt-1 ml-4 space-y-1 text-sm leading-5 text-slate-700 list-disc">
              {toBullets(item).map((bullet, i) => (
                <li key={i}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function ProjectList({ items, muted }) {
  if (!items.length) return null;

  return (
    <div className="mt-3 space-y-4">
      {items.map((item, index) => (
        <div key={`${item.name || "project"}-${index}`} className="resume-item">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-slate-900">{item.name || "Project"}</p>
            <p className="text-xs" style={{ color: muted }}>
              {formatDateRange(item)}
            </p>
          </div>
          {toBullets(item).length ? (
            <ul className="mt-1 ml-4 space-y-1 text-sm leading-5 text-slate-700 list-disc">
              {toBullets(item).map((bullet, i) => (
                <li key={i}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function EducationList({ items, muted }) {
  if (!items.length) return null;

  return (
    <div className="mt-3 space-y-4">
      {items.map((item, index) => (
        <div key={`${item.school || "edu"}-${index}`} className="resume-item">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-slate-900">
              {item.school || "School"}{item.degree ? ` - ${item.degree}` : ""}
            </p>
            <p className="text-xs" style={{ color: muted }}>
              {formatDateRange(item)}
            </p>
          </div>
          {item.field ? <p className="text-sm text-slate-700">{item.field}</p> : null}
          {item.description ? (
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">{item.description}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Summary({ summary }) {
  if (!summary) return null;
  return <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{summary}</p>;
}

function renderSection(section, resume, theme, template) {
  const titleStyle = template?.sectionTitleStyle || "plain";
  const titlePlacement = template?.sectionTitlePlacement || "start";
  const marginTop = typeof template?.sectionGap === "number" ? template.sectionGap : 24;

  switch (section) {
    case "summary":
      return resume.summary ? (
        <section key="summary" className="resume-section">
          <SectionTitle accent={theme.accent} style={titleStyle} placement={titlePlacement} marginTop={marginTop}>Summary</SectionTitle>
          <Summary summary={resume.summary} />
        </section>
      ) : null;
    case "skills":
      return resume.skills?.length ? (
        <section key="skills" className="resume-section">
          <SectionTitle accent={theme.accent} style={titleStyle} placement={titlePlacement} marginTop={marginTop}>Skills</SectionTitle>
          <Skills skills={resume.skills} accent={theme.accent} />
        </section>
      ) : null;
    case "experience":
      return resume.experience?.length ? (
        <section key="experience" className="resume-section">
          <SectionTitle accent={theme.accent} style={titleStyle} placement={titlePlacement} marginTop={marginTop}>Experience</SectionTitle>
          <ExperienceList items={resume.experience} muted={theme.muted} />
        </section>
      ) : null;
    case "projects":
      return resume.projects?.length ? (
        <section key="projects" className="resume-section">
          <SectionTitle accent={theme.accent} style={titleStyle} placement={titlePlacement} marginTop={marginTop}>Projects</SectionTitle>
          <ProjectList items={resume.projects} muted={theme.muted} />
        </section>
      ) : null;
    case "education":
      return resume.education?.length ? (
        <section key="education" className="resume-section">
          <SectionTitle accent={theme.accent} style={titleStyle} placement={titlePlacement} marginTop={marginTop}>Education</SectionTitle>
          <EducationList items={resume.education} muted={theme.muted} />
        </section>
      ) : null;
    default:
      return null;
  }
}

export default function TemplateRenderer({ data, templateId, templateConfig }) {
  const resume = normalizeResume(data);
  const template = getTemplateDefinition(templateId, templateConfig);
  const theme = {
    accent: template.accent || "#7c3aed",
    surface: template.surface || "#ffffff",
    text: template.text || "#111827",
    muted: template.muted || "#6b7280",
  };

  const sectionOrder = Array.isArray(resume.sectionOrder) && resume.sectionOrder.length ? resume.sectionOrder : DEFAULT_ORDER;
  const headerAlign = template.headerAlign || "left";
  const headerTextAlign = headerAlign === "center" ? "center" : headerAlign === "right" ? "right" : "left";

  const renderSections = (sections) => {
    const rendered = sections
      .map((section) => renderSection(section, resume, theme, template))
      .filter(Boolean);

    if (!template.dividerEnabled) return rendered;

    const thickness = typeof template.dividerThickness === "number" ? template.dividerThickness : 1;
    const marginY = typeof template.dividerMarginY === "number" ? template.dividerMarginY : 12;
    const color = template.dividerColor || "#e5e7eb";

    const out = [];
    rendered.forEach((node, index) => {
      out.push(node);
      if (index < rendered.length - 1) {
        out.push(
          <div
            key={`divider-${index}`}
            style={{ borderBottom: `${thickness}px solid ${color}`, margin: `${marginY}px 0` }}
          />
        );
      }
    });
    return out;
  };

  if (template.layout === "sidebar") {
    const mainSections = sectionOrder.filter((section) => section !== "skills");

    return (
      <div className="resume-sheet overflow-hidden">
        <div className="grid min-h-[200mm] grid-cols-[0.92fr_1.18fr]">
          <aside className="p-6 text-white" style={{ background: theme.accent, color: "#fff" }}>
            <h1 className="text-3xl font-semibold tracking-tight">{resume.name || "Your Name"}</h1>
            {resume.headline ? <p className="mt-2 text-sm/6 opacity-90">{resume.headline}</p> : null}
            <ContactLine data={resume} muted="#dbeafe" />
            {renderSection("skills", resume, { ...theme, accent: "#fff", muted: "#dbeafe" }, template)}
          </aside>

          <main className="p-6" style={{ background: theme.surface, color: theme.text }}>
            {renderSections(mainSections)}
          </main>
        </div>
      </div>
    );
  }

  if (template.layout === "split") {
    const mainSections = sectionOrder.filter((section) => ["summary", "experience", "projects"].includes(section));
    const sideSections = sectionOrder.filter((section) => ["skills", "education"].includes(section));

    return (
      <div className="resume-sheet overflow-hidden">
        <div className="grid grid-cols-[1fr_0.85fr] gap-0">
          <main className="p-6" style={{ background: theme.surface, color: theme.text }}>
            <div style={{ textAlign: headerTextAlign }}>
              <h1 className="text-4xl font-semibold tracking-tight">{resume.name || "Your Name"}</h1>
              {resume.headline ? <p className="mt-2 text-base" style={{ color: theme.muted }}>{resume.headline}</p> : null}
              <ContactLine data={resume} muted={theme.muted} align={headerAlign} />
            </div>
            {renderSections(mainSections)}
          </main>

          <aside className="border-l border-slate-200 p-6" style={{ background: `${theme.accent}08`, color: theme.text }}>
            {renderSections(sideSections)}
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="resume-sheet overflow-hidden">
      <div className="p-8" style={{ background: theme.surface, color: theme.text }}>
        <div style={{ textAlign: headerTextAlign }}>
          <h1 className="text-4xl font-semibold tracking-tight">{resume.name || "Your Name"}</h1>
          {resume.headline ? <p className="mt-2 text-base" style={{ color: theme.muted }}>{resume.headline}</p> : null}
          <ContactLine data={resume} muted={theme.muted} align={headerAlign} />
        </div>
        {renderSections(sectionOrder)}
      </div>
    </div>
  );
}
