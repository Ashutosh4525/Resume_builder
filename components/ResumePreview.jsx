import ModernTemplate from "./templates/ModernTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";

export default function ResumePreview({ templateId, data }) {
  switch (templateId) {
    case "modern-1":
      return <ModernTemplate data={data} />;
    case "minimal-1":
      return <MinimalTemplate data={data} />;
    default:
      return <ModernTemplate data={data} />;
  }
}