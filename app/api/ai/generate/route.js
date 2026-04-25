import Groq from "groq-sdk";

export async function POST(req) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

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
  "headline": "",
  "email": "",
  "linkedin": "",
  "website": "",
  "location": "",
  "phone": "",
  "summary": "",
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
  "education": [
    {
      "school": "",
      "degree": "",
      "field": "",
      "start": "",
      "end": "",
      "description": ""
    }
  ]
}

User Input:
"""${text}"""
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
    } catch {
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
