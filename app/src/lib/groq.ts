import { CVData, CoverLetterDetails } from "./types";

export const DEFAULT_GROQ_MODEL =
  process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

export function getApiKey(customKey?: string): string {
  const key = customKey?.trim() || process.env.GROQ_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "Groq API key is required. Please provide an API key in the UI or set GROQ_API_KEY in your .env file."
    );
  }
  return key;
}

export async function groqChat(params: {
  apiKey: string;
  system: string;
  user: string;
  temperature: number;
  maxTokens?: number;
}): Promise<string> {
  const response = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_GROQ_MODEL,
      temperature: params.temperature,
      max_tokens: params.maxTokens ?? 4096,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errText}`);
  }

  const result = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const rawText = result.choices?.[0]?.message?.content?.trim();
  if (!rawText) throw new Error("Empty response received from Groq API.");
  return rawText;
}

export async function generateCoverLetterAI(
  cv: CVData,
  target: {
    companyName: string;
    jobTitle: string;
    hiringManager?: string;
    jobDescription?: string;
    tone?: string;
  },
  customApiKey?: string
): Promise<CoverLetterDetails> {
  const apiKey = getApiKey(customApiKey);

  const prompt = `
You are an expert executive career strategist and award-winning resume writer.
Craft an articulate, deeply persuasive, high-impact cover letter based on the candidate's CV and the target company and role.

CANDIDATE CV DATA:
${JSON.stringify(cv, null, 2)}

TARGET OPPORTUNITY:
- Company: ${target.companyName}
- Job Title: ${target.jobTitle}
- Hiring Manager/Team: ${target.hiringManager || "Hiring Team"}
- Desired Tone: ${target.tone || "Professional and Authoritative"}
${target.jobDescription ? `- Target Job Description & Requirements:\n${target.jobDescription}` : ""}

GUIDELINES:
1. Opening Paragraph: A compelling hook connecting the candidate's high-level background to the company's mission and the specific role.
2. Body Paragraph 1: Highlight 2-3 specific, quantified achievements from their actual CV experience (e.g. percentages, revenue, latency reductions, user scale) directly relevant to the target role.
3. Body Paragraph 2: Demonstrate strong alignment with the company's culture and job requirements, referencing top technical/domain competencies from the CV.
4. Closing Paragraph: An enthusiastic, confident call-to-action expressing readiness for an interview.
5. Sound genuine, human, and authoritative. Avoid generic AI cliches like "In today's fast-paced digital world" or "I am thrilled to apply".

Respond ONLY with a valid JSON object strictly matching this schema:
{
  "date": "Month DD, YYYY",
  "greeting": "Dear ...",
  "openingParagraph": "...",
  "bodyParagraph1": "...",
  "bodyParagraph2": "...",
  "closingParagraph": "...",
  "signOff": "Sincerely,"
}
`;

  const rawText = await groqChat({
    apiKey,
    system:
      "You write tailored, high-quality cover letters. Return only valid JSON.",
    user: prompt,
    temperature: 0.7,
    maxTokens: 2048,
  });

  try {
    const parsed = JSON.parse(rawText);
    return {
      date:
        parsed.date ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      greeting: parsed.greeting || `Dear ${target.hiringManager || "Hiring Team"},`,
      openingParagraph: parsed.openingParagraph || "",
      bodyParagraph1: parsed.bodyParagraph1 || "",
      bodyParagraph2: parsed.bodyParagraph2 || "",
      closingParagraph: parsed.closingParagraph || "",
      signOff: parsed.signOff || "Sincerely,",
    };
  } catch {
    throw new Error(`Failed to parse Groq response as JSON: ${rawText}`);
  }
}

function decodePdfText(pdfBase64: string): string {
  const buffer = Buffer.from(pdfBase64, "base64");
  const latin1 = buffer.toString("latin1");
  const chunks: string[] = [];

  // Extract text from Tj / TJ operators (common in simple PDFs)
  const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
  let m: RegExpExecArray | null;
  while ((m = tjRegex.exec(latin1)) !== null) {
    const decoded = m[1]
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
    if (decoded.trim()) chunks.push(decoded);
  }

  const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
  while ((m = tjArrayRegex.exec(latin1)) !== null) {
    const inner = m[1];
    const parts: string[] = [];
    const strRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
    let s: RegExpExecArray | null;
    while ((s = strRegex.exec(inner)) !== null) {
      parts.push(
        s[1]
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "\r")
          .replace(/\\t/g, "\t")
          .replace(/\\\(/g, "(")
          .replace(/\\\)/g, ")")
          .replace(/\\\\/g, "\\")
      );
    }
    const joined = parts.join("");
    if (joined.trim()) chunks.push(joined);
  }

  // Fallback: pull readable ASCII runs (helps with some encoded PDFs)
  if (chunks.length < 20) {
    const asciiRuns = latin1.match(/[A-Za-z0-9@.\-+/,:%() ]{4,}/g) || [];
    for (const run of asciiRuns) {
      const clean = run.trim();
      if (clean.length > 3 && !/^(obj|endobj|stream|endstream|xref|startxref|Type|Font|Page|Length|Filter|FlateDecode)$/.test(clean)) {
        chunks.push(clean);
      }
    }
  }

  const text = chunks
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30000);

  return text;
}

export async function parseResumePdfAI(
  pdfBase64: string,
  customApiKey?: string
): Promise<Partial<CVData>> {
  const apiKey = getApiKey(customApiKey);
  const extractedText = decodePdfText(pdfBase64);

  if (!extractedText || extractedText.length < 40) {
    throw new Error(
      "Could not extract readable text from this PDF. Please use a text-based PDF (not a scanned image) or fill the form manually."
    );
  }

  const prompt = `
You are an expert ATS parser and resume data extraction system.
Extract all relevant resume information from the resume text below and structure it accurately into clean JSON.

RESUME TEXT:
${extractedText}

EXTRACTION INSTRUCTIONS:
- personalInfo: Extract fullName, title/headline, email, phone, location/address, summary/objective, website, and linkedin.
- experience: Array of work history items with:
  - id: unique string (e.g. "exp-1")
  - company: company name
  - position: job title
  - startDate: e.g. "2021" or "Jan 2021"
  - endDate: e.g. "Present" or "2023"
  - current: boolean (true if currently working there)
  - description: detailed bullet points with achievements and metrics
- education: Array of degrees with:
  - id: unique string (e.g. "edu-1")
  - institution: school/university name
  - degree: e.g. "Bachelor of Science", "Master of Arts"
  - field: major / field of study
  - startDate: e.g. "2016"
  - endDate: e.g. "2020"
  - description: honors, coursework, or activities
- skills: Array of skills found with:
  - id: unique string (e.g. "sk-1")
  - name: skill name
  - level: integer 1 to 5 (estimate 4 or 5 for key skills mentioned prominently)
- languages: Array of spoken languages with:
  - id: unique string (e.g. "lang-1")
  - name: language name
  - proficiency: one of "Beginner", "Elementary", "Intermediate", "Advanced", "Native"
- customSections: Array of other sections found (e.g. "Certifications", "Awards", "Projects", "Publications", "Volunteering", "Hobbies") with:
  - id: unique string (e.g. "cust-1")
  - title: section title
  - items: array of { id: string, text: string }

Respond ONLY with a valid JSON object matching this structure:
{
  "personalInfo": {
    "fullName": "...",
    "title": "...",
    "email": "...",
    "phone": "...",
    "location": "...",
    "summary": "...",
    "website": "...",
    "linkedin": "..."
  },
  "experience": [...],
  "education": [...],
  "skills": [...],
  "languages": [...],
  "customSections": [...]
}
`;

  const rawText = await groqChat({
    apiKey,
    system:
      "You extract structured resume data from text. Return only valid JSON.",
    user: prompt,
    temperature: 0.1,
    maxTokens: 4096,
  });

  try {
    return JSON.parse(rawText) as Partial<CVData>;
  } catch {
    throw new Error(`Failed to parse extracted PDF data as JSON: ${rawText}`);
  }
}
