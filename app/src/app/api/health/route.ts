import { NextResponse } from "next/server";
import { ensureConnected } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureConnected();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}