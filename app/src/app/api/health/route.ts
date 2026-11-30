import { NextResponse } from "next/server";
import { ensureConnected } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    await ensureConnected();
    return NextResponse.json({ ok: true, service: "cv-studio", timestamp }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false, service: "cv-studio", timestamp }, { status: 503 });
  }
}