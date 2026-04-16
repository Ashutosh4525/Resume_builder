"use client";
import { useState,useRef } from "react";
// import ResumePreview from "./ResumePreview";
import AIChatBox from "./AIChatBox";
import ResumeList from "./ResumeList";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ATSChecker from "./ATSChecker";
import { authFetch } from "@/lib/clientAuth";

export default function ResumeForm({ onChange }) {
  const [activeTab, setActiveTab] = useState("edit");
  const [templateId, setTemplateId] = useState("modern-1");

  const [resume, setResume] = useState({
    name: "",
    email: "",
    skills: "",
    experience: [],
    projects: [],
  });
  const resumeRef = useRef();

  // Handle basic input
  const handleChange = (e) => {
    setResume({ ...resume, [e.target.name]: e.target.value });
  };

  const addExperience = () => {
  setResume({
    ...resume,
    experience: [
      ...resume.experience,
      { title: "", company: "", description: "" },
    ],
  });
};

const handleExperienceChange = (index, field, value) => {
  const updated = [...resume.experience];
  updated[index][field] = value;

  setResume({ ...resume, experience: updated });
};

const addProject = () => {
  setResume({
    ...resume,
    projects: [...resume.projects, { name: "", description: "" }],
  });
};

const handleProjectChange = (index, field, value) => {
  const updated = [...resume.projects];
  updated[index][field] = value;

  setResume({ ...resume, projects: updated });
};

const handleAIGenerate = (data) => {
  setResume({
    ...resume,
    ...data,
    skills: data.skills?.join(", ") || "",
  });
};

const handleSave = async () => {
  const res = await authFetch("/api/resume", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "My Resume",
      templateId,
      content: {
        ...resume,
        skills: resume.skills.split(",").map((s) => s.trim()),
      },
    }),
  });

  const data = await res.json();

  if (data.success) {
    alert("Resume saved!");
  } else {
    alert("Error saving resume");
  }
};

const handleSelectResume = (resumeData) => {
  setTemplateId(resumeData.templateId);

  setResume({
    ...resumeData.content,
    skills: resumeData.content.skills?.join(", ") || "",
  });
};

const handleDownloadPDF = async () => {
  const element = resumeRef.current;

  const canvas = await html2canvas(element,{
  scale: 2,
  useCORS: true,
  backgroundColor: "#ffffff",
});
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  const imgWidth = 210;
  const pageHeight = 295;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
  pdf.save("resume.pdf");
};

return (
//   <>
//   <div className="flex gap-4 mb-4">
//   <button
//     onClick={() => setActiveTab("edit")}
//     className={`px-4 py-2 rounded ${
//       activeTab === "edit" ? "bg-purple-600 text-white" : "bg-gray-200"
//     }`}
//   >
//     Edit
//   </button>

//   <button
//     onClick={() => setActiveTab("preview")}
//     className={`px-4 py-2 rounded ${
//       activeTab === "preview" ? "bg-purple-600 text-white" : "bg-gray-200"
//     }`}
//   >
//     Preview
//   </button>

//   <button
//     onClick={() => setActiveTab("ats")}
//     className={`px-4 py-2 rounded ${
//       activeTab === "ats" ? "bg-purple-600 text-white" : "bg-gray-200"
//     }`}
//   >
//     ATS
//   </button>
// </div>
//       <div className="grid grid-cols-2 gap-6 p-6">
//         <AIChatBox onGenerate={handleAIGenerate} />
//         {/* LEFT: FORM */}
//         <div>
//           <h2 className="text-xl font-bold mb-4">Build Resume</h2>

//           <input
//             name="name"
//             placeholder="Name"
//             onChange={handleChange}
//             className="border p-2 w-full mb-2"
//           />

//           <input
//             name="email"
//             placeholder="Email"
//             onChange={handleChange}
//             className="border p-2 w-full mb-2"
//           />

//           <input
//             name="skills"
//             placeholder="Skills (comma separated)"
//             onChange={handleChange}
//             className="border p-2 w-full mb-2"
//           />

//           {/* EXPERIENCE */}
//           <h3 className="mt-4 font-semibold">Experience</h3>
//           <button onClick={addExperience}>+ Add</button>

//           {resume.experience.map((exp, i) => (
            
//             <div key={i} className="border p-2 mt-2">
//               <input
//                 placeholder="Title"
//                 onChange={(e) =>
//                   handleExperienceChange(i, "title", e.target.value)
//                 }
//               />
//               <input
//                 placeholder="Company"
//                 onChange={(e) =>
//                   handleExperienceChange(i, "company", e.target.value)
//                 }
//               />
//               <textarea
//                 placeholder="Description"
//                 onChange={(e) =>
//                   handleExperienceChange(i, "description", e.target.value)
//                 }
//               />
//               <button
//                 onClick={async () => {
//                   const res = await fetch("/api/ai/improve", {
//                     method: "POST",
//                     headers: {
//                       "Content-Type": "application/json",
//                     },
//                     body: JSON.stringify({
//                       text: exp.description,
//                     }),
//                   });

//                   const data = await res.json();

//                   if (data.success) {
//                     handleExperienceChange(i, "description", data.data);
//                   }
//                 }}
//                 className="bg-blue-500 text-white px-2 py-1 mt-1"
//               >
//                 Improve with AI
//               </button>
//             </div>
            
//           ))}

//           {/* PROJECTS */}
//           <h3 className="mt-4 font-semibold">Projects</h3>
//           <button onClick={addProject}>+ Add</button>

//           {resume.projects.map((proj, i) => (
//             <div key={i} className="border p-2 mt-2">
//               <input
//                 placeholder="Project Name"
//                 onChange={(e) =>
//                   handleProjectChange(i, "name", e.target.value)
//                 }
//               />
//               <textarea
//                 placeholder="Description"
//                 onChange={(e) =>
//                   handleProjectChange(i, "description", e.target.value)
//                 }
//               />
//                 <button
//                   onClick={async () => {
//                     const res = await fetch("/api/ai/improve", {
//                       method: "POST",
//                       headers: {
//                         "Content-Type": "application/json",
//                       },
//                       body: JSON.stringify({
//                         text: proj.description,
//                       }),
//                     });

//                     const data = await res.json();

//                     if (data.success) {
//                       handleProjectChange(i, "description", data.data);
//                     }
//                   }}
//                   className="bg-green-500 text-white px-2 py-1 mt-1"
//                 >
//                   Improve with AI
//                 </button>
//             </div>
//           ))}
//     <br/>
//           {/* TEMPLATE SELECTOR */}
//           <select
//             className="mt-4 border p-2"
//             onChange={(e) => setTemplateId(e.target.value)}
//           >
//             <option value="modern-1">Modern</option>
//             <option value="minimal-1">Minimal</option>
//           </select>
//         </div>

//         {/* RIGHT: PREVIEW */}
//         {/* <div ref={resumeRef}  style={{
//         backgroundColor: "#ffffff",
//         color: "#000000",
//       }}>
//           <ResumePreview
//             templateId={templateId}
//             data={{
//               ...resume,
//               skills: resume.skills.split(",").map((s) => s.trim()),
//             }}
//           />
//         </div> */}

//         <button
//           onClick={handleSave}
//           className="bg-black text-white px-4 py-2 mt-4"
//         >
//           Save Resume
//         </button>

//         <ResumeList onSelect={handleSelectResume} />

//         <button
//           onClick={handleDownloadPDF}
//           className="bg-green-600 text-white px-4 py-2 mt-4 ml-2"
//         >
//           Download PDF
//         </button>

//         <ATSChecker
//       resume={{
//         ...resume,
//         skills: resume.skills.split(",").map((s) => s.trim()),
//       }}
//     />
//       </div>
//   </>

  <div className="space-y-6">

    <AIChatBox onGenerate={handleAIGenerate} />

    <div>
      <h2 className="text-xl font-bold mb-4">Build Resume</h2>

      <input name="name" placeholder="Name" onChange={handleChange} className="input" />
      <input name="email" placeholder="Email" onChange={handleChange} className="input" />
      <input name="skills" placeholder="Skills" onChange={handleChange} className="input" />
    </div>

    {/* Experience */}
      <h3>Experience</h3>
      <button onClick={addExperience}>+ Add</button>

      {resume.experience.map((exp, i) => (
        <div key={i}>
          <input onChange={(e) => handleExperienceChange(i, "title", e.target.value)} />
          <input onChange={(e) => handleExperienceChange(i, "company", e.target.value)} />
          <textarea onChange={(e) => handleExperienceChange(i, "description", e.target.value)} />
        </div>
      ))}
           <button
                onClick={async () => {
                  const res = await fetch("/api/ai/improve", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      text: exp.description,
                    }),
                  });

                  const data = await res.json();

                  if (data.success) {
                    handleExperienceChange(i, "description", data.data);
                  }
                }}
                className="bg-blue-500 text-white px-2 py-1 mt-1"
              >
                Improve with AI
              </button>

    {/* </div> */}

    {/* PROJECTS */}
           <h3 className="mt-4 font-semibold">Projects</h3>
           <button onClick={addProject}>+ Add</button>

          {resume.projects.map((proj, i) => (
            <div key={i} className="border p-2 mt-2">
              <input
                placeholder="Project Name"
                onChange={(e) =>
                  handleProjectChange(i, "name", e.target.value)
                }
              />
              <textarea
                placeholder="Description"
                onChange={(e) =>
                  handleProjectChange(i, "description", e.target.value)
                }
              />
                <button
                  onClick={async () => {
                    const res = await fetch("/api/ai/improve", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        text: proj.description,
                      }),
                    });

                    const data = await res.json();

                    if (data.success) {
                      handleProjectChange(i, "description", data.data);
                    }
                  }}
                  className="bg-green-500 text-white px-2 py-1 mt-1"
                >
                  Improve with AI
                </button>
            </div>
          ))}

    <button onClick={handleSave} className="btn">
      Save Resume
    </button>

    <ResumeList onSelect={handleSelectResume} />

  </div>
);
}
