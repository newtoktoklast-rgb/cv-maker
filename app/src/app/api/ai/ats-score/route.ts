import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { analyzeAtsAI } from "@/lib/ats";

export async function POST(req: NextRequest) {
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
  } catch (err: any) {
    console.error("Gemini ATS Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to analyze CV against job description." },
      { status: 500 }
    );
  }
}