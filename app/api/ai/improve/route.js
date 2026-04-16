import Groq from "groq-sdk";

export async function POST(req) {

  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
  try {
    const { text, mode } = await req.json();

    let prompt = "";

if (mode === "enhanced") {
  prompt = `
      You are a professional resume assistant.

      Rewrite the following resume bullet point.

      RULES:
      - Improve clarity and impact
      - Use strong action verbs
      - You MAY enhance wording
      - ONLY include metrics if they are already present
      - DO NOT invent numbers

      Input:
      "${text}"

      Output:
      Only return the improved bullet point.
      `;
      } else {
        // SAFE MODE (default)
        prompt = `
      You are a professional resume assistant.

      Rewrite the following resume bullet point.

      STRICT RULES:
      - DO NOT add any metrics (numbers, %, scale)
      - DO NOT assume achievements
      - Keep it realistic and truthful
      - Use strong action verbs
      - Keep it concise

      Input:
      "${text}"

      Output:
      Only return the improved bullet point.
      `;
      }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "user", content: prompt }
      ],
    });

    const improved =
      completion.choices?.[0]?.message?.content || "Failed to improve";

      const texts = completion.choices[0].message.content;

      const cleaned = improved
        .replace(/\*\*/g, "")
        .replace("Improved:", "")
        .trim();

        // basic check (optional)
        if (/\d+%|\d+\+/.test(texts)) {
          console.warn("AI may have added fake metrics");
        }

    return Response.json({ success: true, data: cleaned });

  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}