/**
 * Optimize resume for one-page format
 */

export function optimizeForOnePage(resume) {
  if (!resume) return resume;

  const optimized = { ...resume };

  // Truncate summary to 2 lines
  if (optimized.summary) {
    const lines = optimized.summary.split("\n").filter(Boolean);
    optimized.summary = lines.slice(0, 2).join("\n").substring(0, 200);
  }

  // Limit skills to top 12
  if (Array.isArray(optimized.skills)) {
    optimized.skills = optimized.skills.slice(0, 12);
  }

  // Limit experience to 3 most recent entries
  if (Array.isArray(optimized.experience)) {
    optimized.experience = optimized.experience
      .slice(0, 3)
      .map((exp) => ({
        ...exp,
        description: shortenDescription(exp.description, 2),
      }));
  }

  // Limit projects to 2 most recent
  if (Array.isArray(optimized.projects)) {
    optimized.projects = optimized.projects
      .slice(0, 2)
      .map((proj) => ({
        ...proj,
        description: shortenDescription(proj.description, 2),
      }));
  }

  // Keep all education but shorten descriptions
  if (Array.isArray(optimized.education)) {
    optimized.education = optimized.education.map((edu) => ({
      ...edu,
      description: shortenDescription(edu.description, 1),
    }));
  }

  return optimized;
}

function shortenDescription(description, maxLines) {
  if (!description) return "";

  if (Array.isArray(description)) {
    return description.slice(0, maxLines).join(" ");
  }

  if (typeof description === "string") {
    const lines = description
      .split("\n")
      .filter(Boolean)
      .slice(0, maxLines);
    return lines.join("\n");
  }

  return description;
}

/**
 * Detect if resume content would fit on one page (approximate)
 * Returns estimated page count based on content
 */
export function estimatePageCount(resume) {
  if (!resume) return 1;

  let contentLength = 0;

  // Header
  contentLength += 50;

  // Summary
  if (resume.summary) {
    contentLength += resume.summary.length / 2;
  }

  // Skills
  if (Array.isArray(resume.skills) && resume.skills.length) {
    contentLength += resume.skills.length * 10 + 50;
  }

  // Experience
  if (Array.isArray(resume.experience) && resume.experience.length) {
    contentLength += resume.experience.length * 180 + 50;
    resume.experience.forEach((exp) => {
      if (exp.description) {
        contentLength += exp.description.length / 3;
      }
    });
  }

  // Projects
  if (Array.isArray(resume.projects) && resume.projects.length) {
    contentLength += resume.projects.length * 150 + 50;
    resume.projects.forEach((proj) => {
      if (proj.description) {
        contentLength += proj.description.length / 3;
      }
    });
  }

  // Education
  if (Array.isArray(resume.education) && resume.education.length) {
    contentLength += resume.education.length * 100 + 50;
  }

  // Estimate: ~2000 characters per page (A4 format)
  const estimatedPages = Math.ceil(contentLength / 2000);
  return Math.max(1, estimatedPages);
}
