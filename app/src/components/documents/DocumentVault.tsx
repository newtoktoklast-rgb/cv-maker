"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserDocument, DocCategory } from "@/lib/types";
import LogoProgressOverlay from "@/components/LogoProgressOverlay";
import {
  IconFile,
  IconMail,
  IconSchool,
  IconCertificate,
  IconGraduationCap,
  IconBuilding,
  IconFolder,
  IconStar,
  IconPlus,
  IconDownload,
  IconTrash,
  IconEye,
  IconRotateCcw,
  IconRotateCw,
  IconX,
  IconCheck,
} from "@/components/Icons";

interface Props {
  initialDocuments: UserDocument[];
}

const BUILTIN_CATEGORIES: { id: DocCategory; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: "CV", label: "CV / Resume Store", icon: IconFile },
  { id: "Cover Letter", label: "Cover Letter Store", icon: IconMail },
  { id: "Grade8", label: "Grade 8", icon: IconSchool },
  { id: "Grade10", label: "Grade 10", icon: IconCertificate },
  { id: "Grade12", label: "Grade 12", icon: IconGraduationCap },
  { id: "University Certificate", label: "University Certificate", icon: IconBuilding },
];

export default function DocumentVault({ initialDocuments }: Props) {
  const [documents, setDocuments] = useState<UserDocument[]>(initialDocuments);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadLabel, setDownloadLabel] = useState("Downloading file");
  const [showModal, setShowModal] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<UserDocument | null>(null);
  const [previewZoom, setPreviewZoom] = useState(1);
  const [editingDoc, setEditingDoc] = useState<UserDocument | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editRotation, setEditRotation] = useState(0);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setPreviewZoom(1);
  }, [previewDoc?._id]);

  useEffect(() => {
    if (!previewDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewDoc(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewDoc]);

  // Extract unique custom categories from existing documents
  const existingCustomCats = Array.from(
    new Set(
      documents
        .filter((d) => d.category === "Custom" && d.customCategory)
        .map((d) => d.customCategory as string)
    )
  );

  const [customCategories, setCustomCategories] = useState<string[]>(
    existingCustomCats.length > 0 ? existingCustomCats : ["Recommendation Letter"]
  );

  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Grade10");
  const [customCategory, setCustomCategory] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const filteredDocs = documents.filter((doc) => {
    if (selectedCategory === "ALL") return true;
    if (selectedCategory === "CV") return doc.category === "CV";
    if (selectedCategory === "Cover Letter") return doc.category === "Cover Letter";
    if (selectedCategory === "Grade8") return doc.category === "Grade8";
    if (selectedCategory === "Grade10") return doc.category === "Grade10";
    if (selectedCategory === "Grade12") return doc.category === "Grade12";
    if (selectedCategory === "University Certificate") return doc.category === "University Certificate";
    return doc.category === "Custom" && doc.customCategory === selectedCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedDocs = filteredDocs.slice((currentPage - 1) * pageSize, currentPage * pageSize);


  const handleCreateNewCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatInput.trim();
    if (!trimmed) return;
    if (!customCategories.includes(trimmed)) {
      setCustomCategories((prev) => [...prev, trimmed]);
    }
    setSelectedCategory(trimmed);
    setNewCatInput("");
    setShowAddCatModal(false);
  };

  const uploadFileWithProgress = (formData: FormData, index: number, total: number) =>
    new Promise<UserDocument>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/documents");
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        const fileFraction = e.loaded / e.total;
        const overall = ((index + fileFraction) / total) * 100;
        setUploadProgress(overall);
      };
      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300) {
            setUploadProgress(((index + 1) / total) * 100);
            resolve(data as UserDocument);
          } else {
            reject(new Error(data.error || "Upload failed"));
          }
        } catch {
          reject(new Error("Upload failed"));
        }
      };
      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(formData);
    });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      setErrorMsg("Please select at least one file (PDF or Image photo).");
      return;
    }

    const isBuiltin = BUILTIN_CATEGORIES.some((c) => c.id === category);
    const finalCategory: DocCategory = isBuiltin ? (category as DocCategory) : "Custom";
    const finalCustomCategory = isBuiltin ? "" : category === "NEW_CUSTOM" ? customCategory.trim() : category;

    if (!isBuiltin && !finalCustomCategory) {
      setErrorMsg("Please provide a name for the custom category.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setErrorMsg("");

    try {
      const uploadedDocs: UserDocument[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const baseTitle = title.trim() || file.name.replace(/\.[^/.]+$/, "");
        const docTitle = files.length > 1 ? `${baseTitle} (Page ${i + 1})` : baseTitle;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", docTitle);
        formData.append("category", finalCategory);
        formData.append("customCategory", finalCustomCategory);

        const newDoc = await uploadFileWithProgress(formData, i, files.length);
        uploadedDocs.push(newDoc);
      }

      setDocuments((prev) => [...uploadedDocs, ...prev]);

      if (finalCustomCategory && !customCategories.includes(finalCustomCategory)) {
        setCustomCategories((prev) => [...prev, finalCustomCategory]);
      }

      setShowModal(false);
      setTitle("");
      setFiles([]);
      setCustomCategory("");
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during upload.");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };


  const handleDownload = async (doc: UserDocument) => {
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadLabel(`Downloading ${doc.fileName || doc.title}`);
    try {
      const res = await fetch(doc.fileUrl);
      if (!res.ok) throw new Error("Download failed");
      const contentLength = res.headers.get("content-length");
      const total = contentLength ? parseInt(contentLength, 10) : 0;

      if (!res.body || !total) {
        const blob = await res.blob();
        setDownloadProgress(100);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = doc.fileName || "document";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }

      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          setDownloadProgress((received / total) * 100);
        }
      }
      const blob = new Blob(chunks as BlobPart[]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.fileName || "document";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloadProgress(100);
    } catch (err) {
      console.error("Download failed:", err);
      window.open(doc.fileUrl, "_blank", "noopener,noreferrer");
    } finally {
      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress(0);
      }, 350);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d._id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleRotate = async (docId: string, currentRotation: number = 0, delta: number) => {
    const newRotation = (currentRotation + delta + 360) % 360;
    setDocuments((prev) =>
      prev.map((d) => (d._id === docId ? { ...d, rotation: newRotation } : d))
    );
    if (previewDoc && previewDoc._id === docId) {
      setPreviewDoc((prev) => (prev ? { ...prev, rotation: newRotation } : null));
    }

    try {
      await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rotation: newRotation }),
      });
    } catch (err) {
      console.error("Failed to update rotation:", err);
    }
  };


  const openEditModal = (doc: UserDocument) => {
    setEditingDoc(doc);
    setEditTitle(doc.title);
    setEditRotation(doc.rotation || 0);
    setEditFile(null);
  };

  const closeEditModal = () => {
    setEditingDoc(null);
    setEditTitle("");
    setEditRotation(0);
    setEditFile(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    setIsUpdating(true);
    try {
      if (editFile) {
        // Replace file: upload new, then delete old
        const formData = new FormData();
        formData.append("file", editFile);
        formData.append("title", editTitle.trim() || editingDoc.title);
        formData.append("category", editingDoc.category);
        formData.append("customCategory", editingDoc.customCategory || "");

        const res = await fetch("/api/documents", { method: "POST", body: formData });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Upload failed");
        }
        const newDoc = await res.json();

        // Delete old file/doc
        await fetch(`/api/documents/${editingDoc._id}`, { method: "DELETE" });

        setDocuments((prev) => [newDoc, ...prev.filter((d) => d._id !== editingDoc._id)]);
      } else {
        // Update metadata only
        const res = await fetch(`/api/documents/${editingDoc._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: editTitle.trim() || editingDoc.title, rotation: editRotation }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Update failed");
        }
        setDocuments((prev) =>
          prev.map((d) =>
            d._id === editingDoc._id ? { ...d, title: editTitle.trim() || editingDoc.title, rotation: editRotation } : d
          )
        );
      }
      closeEditModal();
    } catch (err: any) {
      alert(err.message || "Update failed");
    } finally {
      setIsUpdating(false);
    }
  };

  const openUploadModal = (presetCat?: string) => {
    const target = presetCat || selectedCategory;
    if (target && target !== "ALL") {
      setCategory(target);
    }
    setShowModal(true);
  };

  return (
    <div style={{ marginTop: "1rem" }}>
      {/* Action Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
            Documents
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
            Upload and organize your files.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link
            href="/dashboard/documents/merge"
            className="btn-secondary"
            style={{
              width: "auto",
              padding: "0.65rem 1.25rem",
              fontSize: "0.86rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            Merge PDF Studio
          </Link>
          <button
            className="btn-primary"
            onClick={() => openUploadModal()}
            style={{ width: "auto", padding: "0.65rem 1.35rem", fontSize: "0.86rem" }}
          >
            + Upload Document / Photo
          </button>
        </div>
      </div>


      {/* Category selector */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
          className="form-input"
          style={{ width: "auto", minWidth: 200 }}
        >
          <option value="ALL">All Documents ({documents.length})</option>
          {BUILTIN_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label} ({documents.filter((d) => d.category === cat.id).length})
            </option>
          ))}
          {customCategories.map((cName) => (
            <option key={cName} value={cName}>
              {cName} ({documents.filter((d) => d.category === "Custom" && d.customCategory === cName).length})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setShowAddCatModal(true)}
          className="btn-secondary"
          style={{ width: "auto", padding: "0.45rem 1rem", fontSize: "0.84rem" }}
          title="Add new category store"
        >
          + Add Category
        </button>
      </div>

      {/* Active Category Store Header Banner */}
      {selectedCategory !== "ALL" && (
        <div
          className="glass-card"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-default)",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconFolder size={18} /> {selectedCategory} Category Store
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", margin: "0.2rem 0 0" }}>
              {filteredDocs.length} {filteredDocs.length === 1 ? "document / page" : "documents / pages"} stored in this category. You can add as many documents or photo pages as needed.
            </p>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => openUploadModal(selectedCategory)}
            style={{ width: "auto", padding: "0.5rem 1.2rem", fontSize: "0.84rem" }}
          >
            + Add Document to {selectedCategory}
          </button>
        </div>
      )}

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="dashboard-empty glass-card" style={{ padding: "3rem 1.5rem" }}>
          <div className="dashboard-empty-icon" style={{ display: "flex", justifyContent: "center" }}>
            <IconFile size={36} />
          </div>
          <h3 style={{ marginTop: "1rem" }}>No documents in {selectedCategory === "ALL" ? "this vault" : selectedCategory}</h3>
          <p style={{ maxWidth: 420, margin: "0.5rem auto 1.5rem" }}>
            Upload your Grade 8, Grade 10, Grade 12, University certificates, or custom category documents as images or PDFs.
          </p>
          <button
            className="btn-primary"
            onClick={() => openUploadModal(selectedCategory === "ALL" ? undefined : selectedCategory)}
            style={{ width: "auto", padding: "0.65rem 1.5rem" }}
          >
            + Add First Document to {selectedCategory === "ALL" ? "Vault" : selectedCategory}
          </button>
        </div>

      ) : (
        <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {paginatedDocs.map((doc, index) => {
            const isImage = doc.fileType === "image";
            const categoryBadge = doc.category === "Custom" ? doc.customCategory || "Custom" : doc.category;
const catLabel = categoryBadge;
const prevCatLabel =
  index > 0
    ? paginatedDocs[index - 1].category === "Custom"
      ? paginatedDocs[index - 1].customCategory || "Custom"
      : paginatedDocs[index - 1].category
    : null;
const showGroupHeading = false;

            return (
              <>
              {showGroupHeading && (
                  <h3 style={{ gridColumn: "1 / -1", fontSize: "1rem", fontWeight: 700, margin: "0.5rem 0 0.25rem", color: "var(--text-primary)" }}>
                    {catLabel}
                  </h3>
                )}
                <div key={doc._id} className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "0.9rem" }}>
                <div>
                  {/* Category Tag & File Type */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.55rem",
                        borderRadius: "var(--radius-pill)",
                        background: "var(--bg-secondary)",
                        color: "var(--text-secondary)",
                        border: "1px solid var(--border-default)",
                      }}
                    >
                      {categoryBadge}
                    </span>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        padding: "0.12rem 0.45rem",
                        borderRadius: "4px",
                        background: "var(--bg-secondary)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-default)",
                        textTransform: "uppercase",
                      }}
                    >
                      {isImage ? "IMAGE" : "PDF"}
                    </span>
                  </div>

                  {/* Document Title */}
                  <h4 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.35rem", wordBreak: "break-word", overflowWrap: "anywhere" }}>
                    {doc.title}
                  </h4>

                  <p style={{ fontSize: "0.78rem", color: "var(--text-tertiary)", marginBottom: "1rem", overflowWrap: "anywhere", wordBreak: "break-word" }}>
                    {doc.fileName} • {(doc.fileSize / 1024).toFixed(1)} KB
                  </p>

                  {/* Thumbnail Preview */}
                  <div
                    onClick={() => setPreviewDoc(doc)}
                    style={{
                      height: 100,
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-secondary)",
                      border: "1px dashed var(--border-default)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      overflow: "hidden",
                      marginBottom: "0.75rem",
                      position: "relative",
                    }}
                  >
                    {isImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={doc.fileUrl}
                        alt={doc.title}
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                          transform: `rotate(${doc.rotation || 0}deg)`,
                          transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        }}
                      />
                    ) : (
                      <div style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 36, height: 36, margin: "0 auto 0.25rem", color: "var(--text-tertiary)" }}>
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                          <polyline points="14 2 14 8 20 8"/>
                          <line x1="16" y1="13" x2="8" y2="13"/>
                          <line x1="16" y1="17" x2="8" y2="17"/>
                          <polyline points="10 9 9 9 8 9"/>
                        </svg>
                        <span style={{ fontSize: "0.75rem" }}>Click to Preview PDF</span>
                      </div>
                    )}
                  </div>

                  {/* Rotation Toolbar for Image Photos */}
                  {isImage && (
                    <div style={{ display: "flex", gap: "0.35rem", alignItems: "center", marginBottom: "0.75rem" }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleRotate(doc._id, doc.rotation || 0, -90)}
                        title="Rotate 90° Left"
                        style={{ padding: "0.22rem 0.5rem", fontSize: "0.74rem" }}
                      >
                        ↺ Rotate Left
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleRotate(doc._id, doc.rotation || 0, 90)}
                        title="Rotate 90° Right"
                        style={{ padding: "0.22rem 0.5rem", fontSize: "0.74rem" }}
                      >
                        ↻ Rotate Right
                      </button>
                      {doc.rotation && doc.rotation !== 0 ? (
                        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 600, marginLeft: "auto" }}>
                          {doc.rotation}°
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                  <button
                    className="btn-secondary"
                    onClick={() => openEditModal(doc)}
                    style={{ flex: 1, padding: "0.45rem", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
                  >
                    <span>Edit</span>
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => setPreviewDoc(doc)}
                    style={{ flex: 1, padding: "0.45rem", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
                  >
                    <IconEye size={13} />
                    <span>Preview</span>
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => handleDownload(doc)}
                    style={{ padding: "0.45rem 0.75rem", fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center" }}
                    title="Download file"
                  >
                    <IconDownload size={14} />
                  </button>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(doc._id)}
                    disabled={deletingId === doc._id}
                    style={{ padding: "0.45rem 0.75rem", fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center" }}
                    title="Delete document"
                  >
                    {deletingId === doc._id ? "..." : <IconTrash size={14} />}
                  </button>
                </div>

              </div>
              </>
            );
          })}
        </div>
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
            <button className="btn-secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} style={{ width: "auto", padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} className={n === currentPage ? "btn-primary" : "btn-secondary"} onClick={() => setPage(n)} style={{ width: "auto", padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}>{n}</button>
            ))}
            <button className="btn-secondary" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} style={{ width: "auto", padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>Next</button>
          </div>
        )}
        </>
      )}

      {/* Add Custom Category Name Modal (Triggered by + Sign) */}
      {showAddCatModal && (
        <div className="modal-backdrop" onClick={() => setShowAddCatModal(false)}>
          <div
            className="glass-card modal-container"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 440, padding: "1.5rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <IconPlus size={16} /> Add New Category Store
              </h3>
              <button
                onClick={() => setShowAddCatModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer" }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateNewCatSubmit}>
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Recommendation Letter, Driving License, Work Reference"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  autoFocus
                  required
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-default)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAddCatModal(false)}
                  style={{ width: "auto", padding: "0.55rem 1.1rem" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: "auto", padding: "0.55rem 1.35rem" }}
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="glass-card modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520, padding: "1.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Add Educational / Custom Document</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer" }}
              >
                ×
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "0.75rem", borderRadius: "var(--radius-sm)", fontSize: "0.85rem", marginBottom: "1rem" }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} noValidate>
              {/* Category Selector */}
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                  Document Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-default)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                  }}
                >
                  <optgroup label="Standard Educational Grades">
                    <option value="Grade8">Grade 8 Certificate / Marksheet</option>
                    <option value="Grade10">Grade 10 Certificate / Marksheet</option>
                    <option value="Grade12">Grade 12 Certificate / Marksheet</option>
                    <option value="University Certificate">University Degree / Certificate</option>
                  </optgroup>

                  {customCategories.length > 0 && (
                    <optgroup label="Custom Categories">
                      {customCategories.map((cName) => (
                        <option key={cName} value={cName}>
                          {cName}
                        </option>
                      ))}
                    </optgroup>
                  )}

                  <option value="NEW_CUSTOM">+ Add New Category Name...</option>
                </select>
              </div>

              {/* Custom Category Input if NEW_CUSTOM selected */}
              {category === "NEW_CUSTOM" && (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                    Category Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Recommendation Letter, Internship Certificate, License"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-default)",
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              )}

              {/* Document Title */}
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                  Document Title / Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. High School Leaving Certificate 2022"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-default)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* File Input */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                  Select File(s) or Photo Page(s) * (Select one or multiple)
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.heif"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface)",
                    border: "1px dashed var(--border-default)",
                    color: "var(--text-primary)",
                    fontSize: "0.85rem",
                  }}
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "0.35rem", display: "block" }}>
                  Select 1 or multiple files/photos at once (e.g. Page 1, Page 2, Page 3 of certificate). Max 10MB per file.
                </span>
                {files.length > 0 && (
                  <div style={{ marginTop: "0.5rem", fontSize: "0.82rem", color: "var(--text-primary)", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <IconCheck size={14} /> Ready to upload {files.length} {files.length === 1 ? "file/page" : "files/pages"} into this category
                  </div>
                )}
              </div>


              {/* Form Buttons */}
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                  style={{ width: "auto", padding: "0.6rem 1.2rem" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isUploading}
                  style={{ width: "auto", padding: "0.6rem 1.5rem" }}
                >
                  {isUploading ? <span className="spinner" /> : "Upload Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div
          className="modal-backdrop"
          onClick={() => setPreviewDoc(null)}
          style={{ padding: "1rem" }}
        >
          <div
            className="glass-card modal-container doc-preview-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(1200px, 96vw)",
              maxWidth: "96vw",
              height: "min(92vh, 900px)",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)", overflowWrap: "anywhere" }}>{previewDoc.title}</h3>
                <p style={{ fontSize: "0.78rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0", overflowWrap: "anywhere", wordBreak: "break-word" }}>
                  {(previewDoc.category === "Custom" ? previewDoc.customCategory : previewDoc.category) || "Document"} • {previewDoc.fileName} • {(previewDoc.fileSize / 1024).toFixed(1)} KB
                </p>
              </div>

              <div style={{ display: "flex", gap: "0.45rem", alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
                {previewDoc.fileType === "image" && (
                  <>
                    <button type="button" className="btn-secondary" onClick={() => setPreviewZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }} aria-label="Zoom out">-</button>
                    <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", minWidth: 52, textAlign: "center" }}>{Math.round(previewZoom * 100)}%</span>
                    <button type="button" className="btn-secondary" onClick={() => setPreviewZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }} aria-label="Zoom in">+</button>
                    <button type="button" className="btn-secondary" onClick={() => setPreviewZoom(1)} style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}>Reset</button>
                  </>
                )}
                <button type="button" className="btn-secondary" onClick={() => handleRotate(previewDoc._id, previewDoc.rotation || 0, -90)} style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  <IconRotateCcw size={13} /> Rotate
                </button>
                <button type="button" className="btn-secondary" onClick={() => handleRotate(previewDoc._id, previewDoc.rotation || 0, 90)} style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  <IconRotateCw size={13} /> Rotate
                </button>
                <a href={previewDoc.fileUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem", textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
                  Open
                </a>
                <button type="button" className="btn-secondary" onClick={() => handleDownload(previewDoc)} style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  <IconDownload size={13} /> Download
                </button>
                <button onClick={() => setPreviewDoc(null)} aria-label="Close preview" style={{ background: "none", border: "1px solid var(--border-default)", color: "var(--text-primary)", width: 34, height: 34, borderRadius: 8, fontSize: "1.2rem", cursor: "pointer", lineHeight: 1 }}>
                  x
                </button>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                background: "rgba(255,255,255,0.03)",
                borderRadius: "var(--radius-md)",
                overflow: "auto",
                display: "flex",
                alignItems: previewDoc.fileType === "image" ? "center" : "stretch",
                justifyContent: "center",
                padding: previewDoc.fileType === "image" ? "1rem" : 0,
                border: "1px solid var(--border-default)",
              }}
            >
              {previewDoc.fileType === "image" ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewDoc.fileUrl}
                  alt={previewDoc.title}
                  style={{
                    maxWidth: previewZoom === 1 ? "100%" : "none",
                    maxHeight: previewZoom === 1 ? "100%" : "none",
                    objectFit: "contain",
                    transform: `rotate(${previewDoc.rotation || 0}deg) scale(${previewZoom})`,
                    transformOrigin: "center center",
                    transition: "transform 0.2s ease",
                  }}
                />
              ) : (
                <iframe
                  src={previewDoc.fileUrl}
                  title={previewDoc.title}
                  style={{ width: "100%", height: "100%", minHeight: "65vh", border: "none", background: "#fff" }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {editingDoc && (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div className="glass-card modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440, padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0 }}>Edit Document</h3>
              <button onClick={closeEditModal} style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer" }}>×</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>Title</label>
                <input className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              {editingDoc.fileType === "image" && (
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>Rotation (degrees)</label>
                  <input type="number" className="form-input" value={editRotation} onChange={(e) => setEditRotation(Number(e.target.value))} />
                </div>
              )}
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.4rem" }}>Replace file (optional)</label>
                <input type="file" className="form-input" onChange={(e) => setEditFile(e.target.files?.[0] || null)} />
              </div>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button type="button" className="btn-secondary" onClick={closeEditModal} style={{ width: "auto", padding: "0.5rem 1rem" }}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isUpdating} style={{ width: "auto", padding: "0.5rem 1rem" }}>
                  {isUpdating ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <LogoProgressOverlay
        open={isUploading || isDownloading}
        label={isUploading ? "Uploading documents" : downloadLabel}
        percent={isUploading ? uploadProgress : downloadProgress}
      />
    </div>
  );
}
