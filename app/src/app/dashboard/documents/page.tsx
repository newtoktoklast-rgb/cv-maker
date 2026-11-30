import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import DocumentVault from "@/components/documents/DocumentVault";
import Link from "next/link";

export default async function DocumentsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const db = await getDb();
  const userDocuments = await db
    .collection("documents")
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .toArray();

  const mappedDocuments = userDocuments.map((doc) => {
    const title = (doc.title || "").toLowerCase();
    let category = doc.category;
    let customCategory = doc.customCategory || "";

    if (title.includes("cover letter")) {
      category = "Cover Letter";
      customCategory = "";
    } else if (title.includes("resume") || title.includes("cv")) {
      category = "CV";
      customCategory = "";
    } else if (title.includes("grade 8")) {
      category = "Grade8";
      customCategory = "";
    } else if (title.includes("grade 10")) {
      category = "Grade10";
      customCategory = "";
    } else if (title.includes("grade 12")) {
      category = "Grade12";
      customCategory = "";
    } else if (
      title.includes("bachelor") ||
      title.includes("degree") ||
      title.includes("diploma") ||
      title.includes("transcript") ||
      title.includes("university") ||
      title.includes("medium of instruction") ||
      title.includes("exit exam")
    ) {
      category = "University Certificate";
      customCategory = "";
    } else if (title.includes("portfolio") || title.includes("software engineering evidence")) {
      category = "Custom";
      customCategory = customCategory || "Portfolio";
    } else {
      category = "Custom";
      customCategory = customCategory || doc.category || "Other";
    }

    // Fallback for any unexpected category value
    const validCategories = ["CV", "Cover Letter", "Grade8", "Grade10", "Grade12", "University Certificate", "Custom"];
    if (!validCategories.includes(category)) {
      category = "Custom";
      customCategory = customCategory || doc.category || "Other";
    }

    return {
      _id: doc._id.toString(),
      userId: doc.userId,
      title: doc.title,
      category,
      customCategory,
      fileUrl: doc.fileUrl,
      fileType: doc.fileType,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      publicId: doc.publicId || "",
      rotation: doc.rotation || 0,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  });

  return (
    <div className="dashboard-layout">
      <nav className="dashboard-nav">
        <Link href="/dashboard" className="dashboard-nav-brand">
          <div className="dashboard-nav-brand-icon">
            <svg viewBox="0 0 24 24"><path fill="#030303" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
          </div>
          <span>CV Studio</span>
        </Link>
        <div className="dashboard-nav-right">
          <Link href="/dashboard" className="btn-secondary btn-sm">Back</Link>
        </div>
      </nav>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1>Documents</h1>
            <p>Manage your files.</p>
          </div>
        </div>
        <DocumentVault initialDocuments={mappedDocuments} />
      </main>
    </div>
  );
}