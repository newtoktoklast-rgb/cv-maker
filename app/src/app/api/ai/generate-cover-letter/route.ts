import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { generateCoverLetterAI } from "@/lib/groq";
import { getClientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = rateLimit({ key: `ai-cl:${ip}`, limit: 15, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return rateLimitResponse(rl.resetAt) as unknown as NextResponse;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { cv, target, customApiKey } = body;

    if (!cv || !target?.companyName || !target?.jobTitle) {
      return NextResponse.json(
        { error: "CV data, target company name, and job title are required." },
        { status: 400 }
      );
    }

    const letterDetails = await generateCoverLetterAI(cv, target, customApiKey);
    return NextResponse.json({ letterDetails });
  } catch (err: unknown) {
    console.error("Groq Cover Letter Error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate cover letter.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
