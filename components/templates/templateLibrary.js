export const builtInTemplates = {
  "modern-1": {
    id: "modern-1",
    name: "Modern Slate",
    description: "Balanced layout with a strong header and clear sections.",
    layout: "single",
    accent: "#7c3aed",
    surface: "#ffffff",
    text: "#111827",
    muted: "#6b7280",
    sections: ["summary", "experience", "projects", "education", "skills"],
  },
  "minimal-1": {
    id: "minimal-1",
    name: "Minimal Line",
    description: "Clean, ATS-friendly, and very easy to scan.",
    layout: "single",
    accent: "#0f172a",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#475569",
    sections: ["summary", "skills", "experience", "projects", "education"],
  },
  "editorial-1": {
    id: "editorial-1",
    name: "Editorial",
    description: "Two-column layout with a compact side rail.",
    layout: "sidebar",
    accent: "#0f766e",
    surface: "#f8fafc",
    text: "#0f172a",
    muted: "#475569",
    sections: ["summary", "experience", "projects", "education", "skills"],
  },
  "bold-1": {
    id: "bold-1",
    name: "Bold Grid",
    description: "A sharper, more visual layout for standout portfolios.",
    layout: "split",
    accent: "#ea580c",
    surface: "#fff7ed",
    text: "#1f2937",
    muted: "#6b7280",
    sections: ["summary", "skills", "experience", "projects", "education"],
  },
};

export function defaultCustomTemplate() {
  return {
    id: "custom",
    name: "Custom Import",
    description: "Imported from a JSON template config.",
    layout: "single",
    accent: "#2563eb",
    surface: "#ffffff",
    text: "#111827",
    muted: "#6b7280",
    sections: ["summary", "experience", "projects", "education", "skills"],
    referenceAsset: null,
    headerAlign: "left", // left | center | right
    sectionTitleStyle: "plain", // plain | line
    sectionTitlePlacement: "start", // start | center | end (only for "line")
    sectionGap: 24,
    dividerEnabled: false,
    dividerColor: "#e5e7eb",
    dividerThickness: 1,
    dividerMarginY: 12,
  };
}

export function getTemplateDefinition(templateId, customTemplate) {
  if (templateId === "custom" && customTemplate) {
    return {
      ...defaultCustomTemplate(),
      ...customTemplate,
      id: "custom",
    };
  }

  return builtInTemplates[templateId] || builtInTemplates["modern-1"];
}
