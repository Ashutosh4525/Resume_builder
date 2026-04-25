// import Groq from "groq-sdk";

// function extractKeywords(text) {
//   return text?.toLowerCase().match(/\b[a-zA-Z]+\b/g) || [];
// }

// function calculateKeywordMatch(resumeText, jobText) {
//   const jobKeywords = new Set(extractKeywords(jobText));
//   const resumeKeywords = new Set(extractKeywords(resumeText));

//   if (jobKeywords.size === 0) return 0;

//   let matchCount = 0;
//   jobKeywords.forEach(word => {
//     if (resumeKeywords.has(word)) matchCount++;
//   });

//   return Math.round((matchCount / jobKeywords.size) * 100);
// }

// export async function POST(req) {
//   try {
//     if (!process.env.GROQ_API_KEY) {
//       throw new Error("Missing GROQ_API_KEY");
//     }

//     const { resume, jobDescription } = await req.json();

//     const resumeText = JSON.stringify(resume);

//     // 🔥 Deterministic scoring
//     const keywordScore = calculateKeywordMatch(resumeText, jobDescription);
//     const skillsScore = keywordScore;
//     const experienceScore = keywordScore;

//     const baseScore = Math.round(
//       (keywordScore * 0.5) +
//       (skillsScore * 0.3) +
//       (experienceScore * 0.2)
//     );

//     const groq = new Groq({
//       apiKey: process.env.GROQ_API_KEY,
//     });

//     // 🔥 Better prompt
//     const prompt = `
// You are a senior recruiter.

// ATS SCORES:
// - Overall Score: ${baseScore}
// - Skills Match: ${skillsScore}
// - Experience Match: ${experienceScore}
// - Keyword Match: ${keywordScore}

// TASK:
// 1. Identify missing keywords
// 2. Suggest improvements
// 3. Estimate realistic impact (0–15%)

// STRICT:
// - Do NOT recalculate score
// - Be concise
// - Use only given data

// Return ONLY JSON:
// {
//   "missingKeywords": ["..."],
//   "improvements": [
//     { "text": "...", "impact": 5 }
//   ]
// }

// Resume:
// ${resumeText}

// Job Description:
// ${jobDescription}
// `;

//     const completion = await groq.chat.completions.create({
//       model: "openai/gpt-oss-120b",
//       temperature: 0.2,
//       messages: [{ role: "user", content: prompt }],
//     });

//     let output = completion.choices?.[0]?.message?.content || "{}";
//     output = output.replace(/```json|```/g, "").trim();

//     let parsed;
//     try {
//       parsed = JSON.parse(output);
//     } catch {
//       return Response.json({
//         success: false,
//         error: "Invalid JSON from AI",
//         raw: output,
//       });
//     }

//     return Response.json({
//       success: true,
//       data: {
//         score: baseScore,
//         breakdown: {
//           skills: skillsScore,
//           experience: experienceScore,
//           keywords: keywordScore,
//         },
//         missingKeywords: parsed.missingKeywords || [],
//         improvements: parsed.improvements || [],
//       },
//     });

//   } catch (error) {
//     return Response.json({
//       success: false,
//       error: error.message,
//     });
//   }
// }
import Groq from "groq-sdk";

function extractKeywords(text) {
  return text?.toLowerCase().match(/\b[a-zA-Z]+\b/g) || [];
}

function calculateKeywordMatch(resumeText, jobText) {
  const jobKeywords = new Set(extractKeywords(jobText));
  const resumeKeywords = new Set(extractKeywords(resumeText));

  if (jobKeywords.size === 0) return 0;

  let matchCount = 0;
  jobKeywords.forEach(word => {
    if (resumeKeywords.has(word)) matchCount++;
  });

  return Math.round((matchCount / jobKeywords.size) * 100);
}

export async function POST(req) {
  try {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("Missing GROQ_API_KEY");
    }

    const { resume, jobDescription } = await req.json();

    const resumeText = JSON.stringify(resume);

    // ✅ Deterministic scores
    const keywordScore = calculateKeywordMatch(resumeText, jobDescription);
    const skillsScore = keywordScore;
    const experienceScore = keywordScore;

    const baseScore = Math.round(
      (keywordScore * 0.5) +
      (skillsScore * 0.3) +
      (experienceScore * 0.2)
    );

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = `
You are a senior recruiter.

ATS SCORES:
- Overall Score: ${baseScore}
- Skills Match: ${skillsScore}
- Experience Match: ${experienceScore}
- Keyword Match: ${keywordScore}

TASK:
1. Identify missing keywords
2. Suggest improvements (short)
3. Estimate impact (0–15%)

STRICT:
- Do NOT recalculate scores
- Be concise

RETURN JSON:
{
  "missingKeywords": [],
  "improvements": [{ "text": "", "impact": 5 }]
}

Resume:
${resumeText}

Job Description:
${jobDescription}
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }],
    });

    let output = completion.choices?.[0]?.message?.content || "{}";
    output = output.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch {
      parsed = { missingKeywords: [], improvements: [] };
    }

    return Response.json({
      success: true,
      data: {
        score: baseScore,
        breakdown: {
          skills: skillsScore,
          experience: experienceScore,
          keywords: keywordScore,
        },
        missingKeywords: parsed.missingKeywords || [],
        improvements: parsed.improvements || [],
      },
    });

  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}