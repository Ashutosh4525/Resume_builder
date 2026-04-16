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

export function normalizeResume(resume = {}) {
  return {
    ...createEmptyResume(),
    ...resume,
    skills: normalizeSkills(resume.skills),
    socials: Array.isArray(resume.socials) ? resume.socials : [],
    experience: Array.isArray(resume.experience) ? resume.experience : [],
    projects: Array.isArray(resume.projects) ? resume.projects : [],
    education: Array.isArray(resume.education) ? resume.education : [],
    sectionOrder: Array.isArray(resume.sectionOrder) && resume.sectionOrder.length
      ? resume.sectionOrder
      : DEFAULT_RESUME.sectionOrder,
  };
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
