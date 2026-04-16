import { normalizeResume } from "@/lib/resume";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function textLen(value) {
  return (value || "").toString().trim().length;
}

export function scoreResumeATS(input) {
  const resume = normalizeResume(input);

  const missing = [];
  let score = 0;

  const add = (points, ok, label) => {
    if (ok) score += points;
    else if (label) missing.push(label);
  };

  add(10, textLen(resume.name) >= 2, "Add your full name");
  add(6, textLen(resume.headline) >= 3, "Add a headline (target role)");
  add(8, textLen(resume.email) >= 5, "Add an email address");
  add(6, textLen(resume.phone) >= 6, "Add a phone number");
  add(4, textLen(resume.location) >= 2, "Add a location");
  add(3, textLen(resume.linkedin) >= 5, "Add a LinkedIn URL");
  add(2, textLen(resume.website) >= 5, "Add a portfolio / website");

  add(12, textLen(resume.summary) >= 80, "Write a stronger summary (2-4 lines)");

  const skillsCount = Array.isArray(resume.skills) ? resume.skills.filter(Boolean).length : 0;
  add(10, skillsCount >= 6, "List 6+ relevant skills");

  const exp = Array.isArray(resume.experience) ? resume.experience : [];
  add(10, exp.length >= 1, "Add at least one experience item");
  const expDescPoints = clamp(
    exp.reduce((acc, item) => acc + (textLen(item?.description) >= 60 ? 1 : 0), 0) * 5,
    0,
    15
  );
  score += expDescPoints;
  if (exp.length && expDescPoints < 10) missing.push("Add stronger experience bullet points");

  const projects = Array.isArray(resume.projects) ? resume.projects : [];
  add(5, projects.length >= 1, "Add at least one project");

  const edu = Array.isArray(resume.education) ? resume.education : [];
  add(4, edu.length >= 1, "Add education");

  // Penalize obvious ATS issues lightly (huge unbroken text blocks).
  if (textLen(resume.summary) > 700) score -= 4;

  const normalized = clamp(Math.round(score), 0, 100);

  return {
    score: normalized,
    missing: Array.from(new Set(missing)).slice(0, 6),
  };
}

