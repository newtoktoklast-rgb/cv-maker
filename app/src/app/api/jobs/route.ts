import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";

const STATUSES = ["saved", "applied", "interview", "offer", "rejected"] as const;
type Status = (typeof STATUSES)[number];

async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const jobs = await db
    .collection("job_applications")
    .find({ userId: user.id })
    .sort({ updatedAt: -1 })
    .toArray();

  const mapped = jobs.map((j) => ({
    _id: j._id.toString(),
    company: j.company,
    role: j.role,
    status: j.status,
    url: j.url || "",
    location: j.location || "",
    salary: j.salary || "",
    notes: j.notes || "",
    appliedAt: j.appliedAt || null,
    createdAt: j.createdAt,
    updatedAt: j.updatedAt,
  }));

  return NextResponse.json(mapped);
}

export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const company = (body.company || "").trim();
  const role = (body.role || "").trim();
  if (!company || !role) {
    return NextResponse.json({ error: "Company and role are required." }, { status: 400 });
  }

  const status: Status = STATUSES.includes(body.status) ? body.status : "saved";
  const now = new Date().toISOString();

  const doc = {
    userId: user.id,
    company,
    role,
    status,
    url: body.url?.trim() || "",
    location: body.location?.trim() || "",
    salary: body.salary?.trim() || "",
    notes: body.notes?.trim() || "",
    appliedAt: body.appliedAt || null,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  const result = await db.collection("job_applications").insertOne(doc);

  return NextResponse.json({ _id: result.insertedId.toString(), ...doc }, { status: 201 });
}