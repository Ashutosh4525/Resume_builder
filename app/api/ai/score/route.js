import Groq from "groq-sdk";

export async function POST(req) {

  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
  try {
    const { resume } = await req.json();

    const prompt = `
You are an ATS + recruiting resume reviewer.

Return ONLY valid JSON (no markdown, no extra text) in this exact format:
{
  "score": number (0-100),
  "strengths": string[],
  "issues": string[],
  "quickFixes": string[]
}

Rules:
- Be realistic and direct.
- Do not invent details. Use only the provided resume.
- Keep each bullet under 120 characters.

Resume JSON:
${JSON.stringify(resume)}
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
    });

    let output = completion.choices?.[0]?.message?.content || "{}";
    output = output.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch (error) {
      return Response.json(
        { success: false, error: "Invalid JSON from AI", raw: output },
        { status: 502 }
      );
    }

    return Response.json({ success: true, data: parsed });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

