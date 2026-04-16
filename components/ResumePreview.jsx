import TemplateRenderer from "./templates/TemplateRenderer";

export default function ResumePreview({
  templateId,
  data,
  templateConfig,
  variant = "canvas",
  className = "",
  zoom = 1,
  frame = "default",
}) {
  const content = (
    <TemplateRenderer templateId={templateId} templateConfig={templateConfig} data={data} />
  );

  if (variant === "raw") return content;

  const canvasClassName =
    frame === "tight"
      ? `resume-canvas resume-canvas--tight ${className}`.trim()
      : `resume-canvas ${className}`.trim();
  const transformOrigin = frame === "tight" ? "top left" : "top center";

  return (
    <div className={canvasClassName}>
      <div className="resume-canvas-inner">
        <div
          className="resume-canvas-scale"
          style={{ transform: `scale(${zoom})`, transformOrigin }}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
