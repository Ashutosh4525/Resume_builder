export const runtime = "nodejs";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { normalizeResume } from "@/lib/resume";

function clean(value) {
  return (value || "").toString().replace(/\s+/g, " ").trim();
}

function splitLines(value) {
  const text = (value || "").toString().trim();
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function sectionHeading(title) {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({ text: title.toUpperCase(), bold: true, size: 20, color: "111827" }),
    ],
  });
}

function bodyText(text) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, size: 22, color: "111827" })],
  });
}


export async function POST(req) {
  try {
    const { resume } = await req.json();
    if (!resume) throw new Error("Resume missing");
    let data;
    try {
      data = normalizeResume(resume);
    } catch (err) {
      console.error("NORMALIZE ERROR:", err);
      throw new Error("Invalid resume format");
    }

    const name = clean(data.name) || "Your Name";
    const headline = clean(data.headline);
    const contact = [clean(data.email), clean(data.phone), clean(data.location), clean(data.website), clean(data.linkedin)]
      .filter(Boolean)
      .join(" | ");

    const children = [];

    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: name, bold: true, size: 40, color: "0F172A" })],
      })
    );

    if (headline) children.push(bodyText(headline));
    if (contact) children.push(new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: contact, size: 20, color: "475569" })] }));

    const sectionOrder = Array.isArray(data.sectionOrder) && data.sectionOrder.length
      ? data.sectionOrder
      : ["summary", "skills", "experience", "projects", "education"];

    for (const section of sectionOrder) {
      if (section === "summary" && clean(data.summary)) {
        children.push(sectionHeading("Summary"));
        children.push(...splitLines(data.summary).map((line) => bodyText(line)));
      }

      if (section === "skills" && Array.isArray(data.skills) && data.skills.length) {
        children.push(sectionHeading("Skills"));
        children.push(bodyText(data.skills.filter(Boolean).join(", ")));
      }

      if (section === "experience" && Array.isArray(data.experience) && data.experience.length) {
        children.push(sectionHeading("Experience"));
        for (const item of data.experience) {
          const left = [clean(item?.title), clean(item?.company)].filter(Boolean).join(" - ");
          if (left) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: left, bold: true, size: 22, color: "0F172A" })],
              })
            );
          }
          const lines = splitLines(item?.description);
          if (lines.length) {
            for (const line of lines) {
              children.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 60 },
                  children: [new TextRun({ text: line, size: 22, color: "111827" })],
                })
              );
            }
          }
        }
      }

      if (section === "projects" && Array.isArray(data.projects) && data.projects.length) {
        children.push(sectionHeading("Projects"));
        for (const item of data.projects) {
          const title = clean(item?.name);
          if (title) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: title, bold: true, size: 22, color: "0F172A" })],
              })
            );
          }
          const lines = splitLines(item?.description);
          if (lines.length) {
            for (const line of lines) {
              children.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 60 },
                  children: [new TextRun({ text: line, size: 22, color: "111827" })],
                })
              );
            }
          }
        }
      }

      if (section === "education" && Array.isArray(data.education) && data.education.length) {
        children.push(sectionHeading("Education"));
        for (const item of data.education) {
          const left = [clean(item?.school), clean(item?.degree)].filter(Boolean).join(" - ");
          if (left) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: left, bold: true, size: 22, color: "0F172A" })],
              })
            );
          }
          const field = clean(item?.field);
          if (field) children.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: field, size: 22, color: "111827" })] }));
          const lines = splitLines(item?.description);
          if (lines.length) children.push(...lines.map((line) => bodyText(line)));
        }
      }
    }

    const doc = new Document({
      sections: [
        {
          properties: {},
          children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const uint8Array = new Uint8Array(buffer);

    return new Response(uint8Array, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(name.replace(/[^a-z0-9 -]/gi, "").trim() || "resume")}.docx"`,
      },
    });
  } catch (error) {
    console.error("DOCX ERROR:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// export const runtime = "nodejs";

// import { Document, Packer, Paragraph, TextRun } from "docx";
// import { normalizeResume } from "@/lib/resume";

// export async function POST(req) {
//   try {
//     const { resume } = await req.json();
//     if (!resume) throw new Error("Resume missing");

//     let data;
//     try {
//       data = normalizeResume(resume);
//     } catch (err) {
//       console.error("NORMALIZE ERROR:", err);
//       throw new Error("Invalid resume format");
//     }

//     data = {
//       name: "",
//       headline: "",
//       email: "",
//       phone: "",
//       location: "",
//       website: "",
//       linkedin: "",
//       summary: "",
//       skills: [],
//       experience: [],
//       projects: [],
//       education: [],
//       ...data,
//     };

//     const safeName = data.name.replace(/[^a-z0-9 -]/gi, "").trim() || "resume";

//     const doc = new Document({
//       sections: [
//         {
//           children: [
//             new Paragraph({
//               children: [
//                 new TextRun({
//                   text: data.name || "Your Name",
//                   bold: true,
//                   size: 40,
//                 }),
//               ],
//             }),
//             new Paragraph("DOCX working ✅"),
//           ],
//         },
//       ],
//     });

//     const buffer = await Packer.toBuffer(doc);

//     return new Response(new Uint8Array(buffer), {
//       status: 200,
//       headers: {
//         "Content-Type":
//           "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//         "Content-Disposition": `attachment; filename="${safeName}.docx"`,
//       },
//     });
//   } catch (error) {
//     console.error("DOCX ERROR:", error);

//     return new Response(
//       JSON.stringify({ success: false, error: error.message }),
//       { status: 500 }
//     );
//   }
// }