import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import DocumentVault from "@/components/documents/DocumentVault";
import DocumentMergerSection from "@/components/documents/DocumentMergerSection";
import Link from "next/link";

export default async function DocumentsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const db = await getDb();
  const [userDocuments, userCvs, userCoverLetters] = await Promise.all([
    db.collection("documents").find({ userId: session.user.id }).sort({ createdAt: -1 }).toArray(),
    db.collection("cvs").find({ userId: session.user.id }).sort({ updatedAt: -1 }).toArray(),
    db.collection("cover_letters").find({ userId: session.user.id }).sort({ updatedAt: -1 }).toArray(),
  ]);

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

  const mappedCvs = userCvs.map((cv) => ({
    _id: cv._id.toString(),
    personalInfo: {
      fullName: cv.personalInfo?.fullName || "Untitled CV",
      title: cv.personalInfo?.title || "",
    },
    templateId: cv.templateId || "modern",
    updatedAt: cv.updatedAt || cv.createdAt || new Date().toISOString(),
  }));

  const mappedCoverLetters = userCoverLetters.map((cl) => ({
    _id: cl._id.toString(),
    title: cl.title || "Untitled Cover Letter",
    templateId: cl.templateId || "modern",
    recipient: {
      companyName: cl.recipient?.companyName || "",
      jobTitle: cl.recipient?.jobTitle || "",
    },
    updatedAt: cl.updatedAt || cl.createdAt || new Date().toISOString(),
  }));

  return (
    <div className="dashboard-layout">
      <nav className="dashboard-nav">
        <Link href="/dashboard" className="dashboard-nav-brand">
          <div className="dashboard-nav-brand-icon" style={{ background: "#030303", padding: 4 }}>
            <img src="/cvmaker_white_line_logo.svg" alt="CV Studio" style={{ width: "100%", height: "100%" }} />
          </div>
          <span>CV Studio</span>
        </Link>
        <div className="dashboard-nav-right">
          <Link href="/dashboard" className="btn-secondary btn-sm">Back</Link>
        </div>
      </nav>
      <main className="dashboard-content">
        <DocumentVault initialDocuments={mappedDocuments} />
        <div style={{ marginTop: "2rem" }}>
          <DocumentMergerSection
            cvs={mappedCvs}
            coverLetters={mappedCoverLetters}
            documents={mappedDocuments}
          />
        </div>
      </main>
    </div>
  );
}