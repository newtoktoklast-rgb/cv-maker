import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { uploadFileToCloudinary } from "@/lib/cloudinary";
import { getClientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

export async function GET(req: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 100, 1), 200);
  const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

  const db = await getDb();
  const [docs, total] = await Promise.all([
    db
      .collection("documents")
      .find({ userId: user.id })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .toArray(),
    db.collection("documents").countDocuments({ userId: user.id }),
  ]);

  const mapped = docs.map((doc) => ({
    _id: doc._id.toString(),
    userId: doc.userId,
    title: doc.title,
    category: doc.category,
    customCategory: doc.customCategory || "",
    fileUrl: doc.fileUrl,
    fileType: doc.fileType,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    publicId: doc.publicId || "",
    rotation: doc.rotation || 0,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }));

  return NextResponse.json(mapped, { headers: { "X-Total-Count": String(total) } });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = rateLimit({ key: `docs-upload:${ip}`, limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return rateLimitResponse(rl.resetAt) as unknown as NextResponse;

  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const title = (formData.get("title") as string) || "Untitled Document";
    const category = (formData.get("category") as string) || "Custom";
    const customCategory = (formData.get("customCategory") as string) || "";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.` },
        { status: 413 }
      );
    }

    const mimeType = file.type || "application/octet-stream";
    const fileNameLower = file.name.toLowerCase();
    const isPdf =
      mimeType === "application/pdf" ||
      mimeType === "application/x-pdf" ||
      mimeType.includes("pdf") ||
      fileNameLower.endsWith(".pdf");
    const isImage =
      mimeType.startsWith("image/") ||
      /\.(jpg|jpeg|png|webp|gif|heic|heif|bmp|tif|tiff)$/i.test(fileNameLower);
    if (!isPdf && !isImage) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload a PDF or image file." },
        { status: 400 }
      );
    }
    const fileType = isPdf ? "pdf" : "image";

    const db = await getDb();

    // 1. Try Cloudinary Upload
    let fileUrl = "";
    let publicId = "";

    const cloudRes = await uploadFileToCloudinary(buffer, file.name, mimeType);
    if (cloudRes && cloudRes.url) {
      fileUrl = cloudRes.url;
      publicId = cloudRes.publicId;
    } else {
      // 2. High-reliability MongoDB binary asset storage
      const fileInsertResult = await db.collection("document_files").insertOne({
        userId: user.id,
        fileName: file.name,
        mimeType,
        data: buffer,
        createdAt: new Date().toISOString(),
      });
      fileUrl = `/api/documents/file/${fileInsertResult.insertedId.toString()}`;
      publicId = `local_${fileInsertResult.insertedId.toString()}`;
    }

    const now = new Date().toISOString();
    const documentRecord = {
      userId: user.id,
      title,
      category,
      customCategory,
      fileUrl,
      fileType,
      fileName: file.name,
      fileSize: file.size,
      publicId,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("documents").insertOne(documentRecord);

    return NextResponse.json(
      {
        _id: result.insertedId.toString(),
        ...documentRecord,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Failed to upload document:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}