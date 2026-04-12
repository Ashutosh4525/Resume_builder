'use client'
import ResumeForm from "@/components/ResumeForm";
import ResumePreview from "@/components/ResumePreview";
import { useState } from "react";

const dummyData = {
  name: "Ashutosh",
  email: "test@gmail.com",
  skills: ["React", "Node"],
  experience: [
    {
      title: "Frontend Dev",
      company: "XYZ",
      description: "Built UI components",
    },
  ],
  projects: [
    {
      name: "Resume Builder",
      description: "AI-powered resume app",
    },
  ],
};

export default function Page() {
  // const [template,setTemplate]=useState("")
  return (
    <>
    <ResumeForm/>

    {/* <div className="p-10">
      <select onChange={(e) => setTemplate(e.target.value)}>
        <option value="modern-1">Modern</option>
        <option value="minimal-1">Minimal</option>
      </select>
      <ResumePreview templateId={template} data={dummyData} />
    </div> */}
    </>
  );
}