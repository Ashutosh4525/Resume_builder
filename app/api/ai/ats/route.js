import Groq from "groq-sdk";


export async function POST(req) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
  try {
    const { resume, jobDescription } = await req.json();

    const prompt = `
Act as an ATS (Applicant Tracking System).

Analyze the resume against the job description.

STRICT RULES:
- Do NOT hallucinate
- Only use given data
- Be realistic

Return ONLY JSON in this format:

{
  "score": number (0-100),
  "missingKeywords": [],
  "improvements": []
}

Resume:
${JSON.stringify(resume)}

Job Description:
${jobDescription}
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
    });

    let output = completion.choices?.[0]?.message?.content || "{}";

    // Clean response
    output = output.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch (err) {
      return Response.json({
        success: false,
        error: "Invalid JSON from AI",
        raw: output,
      });
    }

    return Response.json({ success: true, data: parsed });

  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}