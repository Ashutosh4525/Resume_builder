import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { text } = await req.json();

    const prompt = `
    Act as a professional resume writer.

    Rewrite the following resume bullet point:
    - Use strong action verbs
    - Make it clear and professional
    - DO NOT add any fake numbers, metrics, or achievements
    - ONLY use information provided in the text
    - If no metrics are given, do not invent any

    Text:
    "${text}"

              `;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "user", content: prompt }
      ],
    });

    const improved =
      completion.choices?.[0]?.message?.content || "Failed to improve";

      const texts = completion.choices[0].message.content;

        // basic check (optional)
        if (/\d+%|\d+\+/.test(texts)) {
          console.warn("AI may have added fake metrics");
        }

    return Response.json({ success: true, data: improved });

  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}