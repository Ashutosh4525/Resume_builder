const DEFAULT_RESUME = {
  name: "",
  email: "",
  phone: "",
  location: "",
  headline: "",
  website: "",
  linkedin: "",
  summary: "",
  skills: [],
  socials: [],
  experience: [],
  projects: [],
  education: [],
  sectionOrder: ["summary", "skills", "experience", "projects", "education"],
};

export function createResumeId(prefix = "item") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyResume() {
  return structuredClone(DEFAULT_RESUME);
}

export function cloneResume(resume = {}) {
  return structuredClone(resume || {});
}

export function normalizeSkills(skills) {
  if (Array.isArray(skills)) {
    return skills.filter(Boolean);
  }

  if (typeof skills === "string") {
    return skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizePoints(points) {
  if (Array.isArray(points)) {
    return points
      .map((point) => point?.toString().trim())
      .filter(Boolean);
  }

  if (typeof points === "string") {
    return points
      .split(/\r?\n|(?:^|\s)[*-]\s+/)
      .map((point) => point.trim())
      .filter(Boolean);
  }

  return [];
}

function descriptionFromPoints(points = []) {
  if (!points.length) return "";
  return points.join("\n");
}

function normalizeDateRangeItem(item = {}) {
  const points = normalizePoints(item.points);
  const description =
    typeof item.description === "string" && item.description.trim()
      ? item.description.trim()
      : descriptionFromPoints(points);

  return {
    ...item,
    description,
    points,
    start: item.start || item.startDate || "",
    end: item.isCurrent ? "" : item.end || item.endDate || "",
    isCurrent: Boolean(item.isCurrent),
  };
}

function normalizeEducationItem(item = {}) {
  return {
    ...item,
    description: typeof item.description === "string" ? item.description.trim() : "",
    start: item.start || item.startDate || "",
    end: item.isCurrent ? "" : item.end || item.endDate || "",
    isCurrent: Boolean(item.isCurrent),
  };
}

export function normalizeResume(resume = {}) {
  return {
    ...createEmptyResume(),
    ...resume,
    skills: normalizeSkills(resume.skills),
    socials: Array.isArray(resume.socials) ? resume.socials : [],
    experience: Array.isArray(resume.experience) ? resume.experience.map(normalizeDateRangeItem) : [],
    projects: Array.isArray(resume.projects) ? resume.projects.map(normalizeDateRangeItem) : [],
    education: Array.isArray(resume.education) ? resume.education.map(normalizeEducationItem) : [],
    sectionOrder:
      Array.isArray(resume.sectionOrder) && resume.sectionOrder.length
        ? resume.sectionOrder
        : DEFAULT_RESUME.sectionOrder,
  };
}

export function mergeResumePatch(baseResume = {}, patchResume = {}) {
  const base = normalizeResume(baseResume);
  const patch = patchResume && typeof patchResume === "object" ? patchResume : {};

  return normalizeResume({
    ...base,
    ...patch,
    skills: patch.skills ?? base.skills,
    socials: patch.socials ?? base.socials,
    experience: patch.experience ?? base.experience,
    projects: patch.projects ?? base.projects,
    education: patch.education ?? base.education,
    sectionOrder: patch.sectionOrder ?? base.sectionOrder,
  });
}

export function resumeToPayload(resume = {}) {
  return {
    ...normalizeResume(resume),
    skills: normalizeSkills(resume.skills),
  };
}

export function moveItem(items = [], fromIndex, toIndex) {
  if (!Array.isArray(items)) return [];
  if (fromIndex < 0 || toIndex < 0) return items;
  if (fromIndex >= items.length || toIndex >= items.length) return items;
  if (fromIndex === toIndex) return items;

  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}
