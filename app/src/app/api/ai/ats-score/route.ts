import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { analyzeAtsAI } from "@/lib/ats";
import { getClientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = rateLimit({ key: `ai-ats:${ip}`, limit: 15, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return rateLimitResponse(rl.resetAt) as unknown as NextResponse;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { cv, jobDescription, customApiKey } = body;

    if (!cv || !jobDescription || typeof jobDescription !== "string" || jobDescription.trim().length < 20) {
      return NextResponse.json(
        { error: "CV data and a job description (min 20 chars) are required." },
        { status: 400 }
      );
    }

    const analysis = await analyzeAtsAI(cv, jobDescription, customApiKey);
    return NextResponse.json({ analysis });
  } catch (err: unknown) {
    console.error("Groq ATS Error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to analyze CV against job description.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}