import { getApiKey, groqChat } from "@/lib/groq";

export interface AtsAnalysis {
  score: number;
  missingKeywords: string[];
  matchedKeywords: string[];
  suggestions: string[];
  strengths: string[];
}

export async function analyzeAtsAI(
  cv: unknown,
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

  const rawText = await groqChat({
    apiKey,
    system:
      "You are an ATS analyst. Return only valid JSON matching the requested schema.",
    user: prompt,
    temperature: 0.4,
    maxTokens: 2048,
  });

  try {
    const parsed = JSON.parse(rawText);
    return {
      score:
        typeof parsed.score === "number"
          ? Math.max(0, Math.min(100, parsed.score))
          : 0,
      missingKeywords: Array.isArray(parsed.missingKeywords)
        ? parsed.missingKeywords
        : [],
      matchedKeywords: Array.isArray(parsed.matchedKeywords)
        ? parsed.matchedKeywords
        : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    };
  } catch {
    throw new Error(`Failed to parse ATS analysis as JSON: ${rawText}`);
  }
}
