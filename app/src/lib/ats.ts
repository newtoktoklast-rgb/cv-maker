import { getApiKey, DEFAULT_GEMINI_MODEL } from "@/lib/gemini";

export interface AtsAnalysis {
  score: number;
  missingKeywords: string[];
  matchedKeywords: string[];
  suggestions: string[];
  strengths: string[];
}

export async function analyzeAtsAI(
  cv: any,
  jobDescription: string,
  customApiKey?: string
): Promise<AtsAnalysis> {
  const apiKey = getApiKey(customApiKey);

  const prompt = `You are an expert Applicant Tracking System (ATS) and senior recruiter. Analyze the candidate CV against the job description and return a JSON object.

CANDIDATE CV (JSON):
${JSON.stringify(cv, null, 2)}

JOB DESCRIPTION:
${jobDescription}

Score the CV from 0-100 based on keyword coverage, skills alignment, experience relevance, and formatting clarity. Identify keywords present in the job description but missing from the CV, keywords already matched, concrete improvement suggestions, and genuine strengths.

Respond ONLY with a valid JSON object strictly matching this schema:
{
  "score": 0,
  "missingKeywords": ["..."],
  "matchedKeywords": ["..."],
  "suggestions": ["..."],
  "strengths": ["..."]
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini ATS analysis error (${response.status}): ${errText}`);
  }

  const result = await response.json();
  const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("Empty ATS response received from Gemini API.");

  try {
    const parsed = JSON.parse(rawText);
    return {
      score: typeof parsed.score === "number" ? Math.max(0, Math.min(100, parsed.score)) : 0,
      missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : [],
      matchedKeywords: Array.isArray(parsed.matchedKeywords) ? parsed.matchedKeywords : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    };
  } catch {
    throw new Error(`Failed to parse ATS analysis as JSON: ${rawText}`);
  }
}