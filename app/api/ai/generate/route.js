import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { text } = await req.json();

    const prompt = `
Convert the following user input into a structured resume JSON.

STRICT RULES:
- Return ONLY valid JSON
- Do NOT add extra text
- Do NOT hallucinate (only use given info)
- If something is missing, leave it empty

Format:
{
  "name": "",
  "email": "",
  "skills": [],
  "experience": [
    {
      "title": "",
      "company": "",
      "description": ""
    }
  ],
  "projects": [
    {
      "name": "",
      "description": ""
    }
  ],
  "summary": ""
}

User Input:
"""${text}"""
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
    });

    let output = completion.choices?.[0]?.message?.content || "{}";

    // 🛡️ Clean JSON (important)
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