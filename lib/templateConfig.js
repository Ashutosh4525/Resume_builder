const ALLOWED_LAYOUTS = new Set(["single", "sidebar", "split"]);
const ALLOWED_SECTIONS = new Set(["summary", "skills", "experience", "projects", "education"]);
const ALLOWED_HEADER_ALIGN = new Set(["left", "center", "right"]);
const ALLOWED_TITLE_STYLE = new Set(["plain", "line"]);
const ALLOWED_TITLE_PLACEMENT = new Set(["start", "center", "end"]);

function clampNumber(value, { min, max, fallback }) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function pickString(value, fallback = "") {
  if (typeof value !== "string") return fallback;
  return value;
}

function pickBoolean(value, fallback = false) {
  if (typeof value !== "boolean") return fallback;
  return value;
}

function pickColor(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return trimmed;
  if (/^(rgb|rgba|hsl|hsla)\(/i.test(trimmed)) return trimmed;
  return fallback;
}

export function sanitizeTemplateConfig(input, options = {}) {
  const raw = input && typeof input === "object" ? input : {};
  const keepReferenceAsset = Boolean(options.keepReferenceAsset);

  const layout = ALLOWED_LAYOUTS.has(raw.layout) ? raw.layout : "single";
  const sections = Array.isArray(raw.sections) ? raw.sections.filter((s) => ALLOWED_SECTIONS.has(s)) : [];

  return {
    id: "custom",
    name: pickString(raw.name, "Custom Import").slice(0, 80),
    description: pickString(raw.description, "Imported from a JSON template config.").slice(0, 160),
    layout,
    accent: pickColor(raw.accent, "#2563eb"),
    surface: pickColor(raw.surface, "#ffffff"),
    text: pickColor(raw.text, "#111827"),
    muted: pickColor(raw.muted, "#6b7280"),
    sections: sections.length ? sections : ["summary", "experience", "projects", "education", "skills"],

    headerAlign: ALLOWED_HEADER_ALIGN.has(raw.headerAlign) ? raw.headerAlign : "left",
    sectionTitleStyle: ALLOWED_TITLE_STYLE.has(raw.sectionTitleStyle) ? raw.sectionTitleStyle : "plain",
    sectionTitlePlacement: ALLOWED_TITLE_PLACEMENT.has(raw.sectionTitlePlacement) ? raw.sectionTitlePlacement : "start",
    sectionGap: clampNumber(raw.sectionGap, { min: 0, max: 72, fallback: 24 }),

    dividerEnabled: pickBoolean(raw.dividerEnabled, false),
    dividerColor: pickColor(raw.dividerColor, "#e5e7eb"),
    dividerThickness: clampNumber(raw.dividerThickness, { min: 1, max: 8, fallback: 1 }),
    dividerMarginY: clampNumber(raw.dividerMarginY, { min: 0, max: 48, fallback: 12 }),

    referenceAsset: keepReferenceAsset && raw.referenceAsset ? raw.referenceAsset : null,
  };
}
