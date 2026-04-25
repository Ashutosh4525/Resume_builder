import Groq from "groq-sdk";

export async function POST(req) {
  try {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("Missing GROQ_API_KEY");
    }

    const { resume, jobDescription } = await req.json();

    if (!resume) {
      return Response.json({
        success: false,
        error: "Resume required",
      });
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = `
You are an expert ATS resume optimizer.

TASK:
Optimize the resume based on job description.

STRICT RULES:
- Improve wording, clarity, ATS keywords
- DO NOT invent fake experience
- DO NOT add fake numbers
- Keep it realistic
- Keep structure same

RETURN JSON ONLY:
{
  "summary": "...",
  "experience": [
    {
      "title": "...",
      "company": "...",
      "start": "",
      "end": "",
      "isCurrent": false,
      "description": "...",
      "points": ["...", "..."]
    }
  ],
  "skills": ["...", "..."]
}

Resume:
${JSON.stringify(resume)}

Job Description:
${jobDescription}
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    });

    let output = completion.choices?.[0]?.message?.content || "{}";

    output = output.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch {
      return Response.json({
        success: false,
        error: "Invalid JSON from AI",
        raw: output,
      });
    }

    return Response.json({
      success: true,
      data: parsed,
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message,
    });
  }
}
