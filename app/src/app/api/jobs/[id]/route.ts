import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";

const STATUSES = ["saved", "applied", "interview", "offer", "rejected"] as const;

async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const body = await req.json();
  const updates: Record<string, any> = { updatedAt: new Date().toISOString() };

  if (typeof body.company === "string") updates.company = body.company.trim();
  if (typeof body.role === "string") updates.role = body.role.trim();
  if (typeof body.status === "string" && STATUSES.includes(body.status)) updates.status = body.status;
  if (typeof body.url === "string") updates.url = body.url.trim();
  if (typeof body.location === "string") updates.location = body.location.trim();
  if (typeof body.salary === "string") updates.salary = body.salary.trim();
  if (typeof body.notes === "string") updates.notes = body.notes.trim();
  if (body.appliedAt !== undefined) updates.appliedAt = body.appliedAt || null;

  const db = await getDb();
  const result = await db.collection("job_applications").updateOne(
    { _id: objectId, userId: user.id },
    { $set: updates }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection("job_applications").deleteOne({ _id: objectId, userId: user.id });

  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}