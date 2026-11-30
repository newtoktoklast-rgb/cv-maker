"use client";

import { useState } from "react";

type Status = "saved" | "applied" | "interview" | "offer" | "rejected";

interface Job {
  _id: string;
  company: string;
  role: string;
  status: Status;
  url: string;
  location: string;
  salary: string;
  notes: string;
  appliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const COLUMNS: { key: Status; label: string; color: string }[] = [
  { key: "saved", label: "Saved", color: "#64748b" },
  { key: "applied", label: "Applied", color: "#2563eb" },
  { key: "interview", label: "Interview", color: "#ca8a04" },
  { key: "offer", label: "Offer", color: "#16a34a" },
  { key: "rejected", label: "Rejected", color: "#dc2626" },
];

const emptyForm = {
  company: "",
  role: "",
  status: "saved" as Status,
  url: "",
  location: "",
  salary: "",
  notes: "",
  appliedAt: "",
};

export default function JobTracker({ initialJobs }: { initialJobs: Job[] }) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (job: Job) => {
    setEditing(job);
    setForm({
      company: job.company,
      role: job.role,
      status: job.status,
      url: job.url,
      location: job.location,
      salary: job.salary,
      notes: job.notes,
      appliedAt: job.appliedAt ? job.appliedAt.slice(0, 10) : "",
    });
    setError(null);
    setShowForm(true);
  };

  const save = async () => {
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        const res = await fetch(`/api/jobs/${editing._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        setJobs((prev) =>
          prev.map((j) =>
            j._id === editing._id
              ? {
                  ...j,
                  company: form.company.trim(),
                  role: form.role.trim(),
                  status: form.status,
                  url: form.url.trim(),
                  location: form.location.trim(),
                  salary: form.salary.trim(),
                  notes: form.notes.trim(),
                  appliedAt: form.appliedAt || null,
                  updatedAt: new Date().toISOString(),
                }
              : j
          )
        );
      } else {
        const res = await fetch("/api/jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Create failed");
        setJobs((prev) => [data, ...prev]);
      }
      setShowForm(false);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this application?")) return;
    const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
    if (res.ok) setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  const move = async (id: string, status: Status) => {
    setJobs((prev) => prev.map((j) => (j._id === id ? { ...j, status } : j)));
    await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const onDrop = (status: Status) => {
    if (draggingId) {
      move(draggingId, status);
      setDraggingId(null);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <h1 style={{ margin: 0 }}>Job Tracker</h1>
        <button className="btn-primary" onClick={openCreate} type="button" style={{ width: "auto", padding: "0.5rem 1.1rem" }}>
          + Add Application
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(220px, 1fr))",
          gap: "0.75rem",
          overflowX: "auto",
        }}
      >
        {COLUMNS.map((col) => {
          const colJobs = jobs.filter((j) => j.status === col.key);
          return (
            <div
              key={col.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(col.key)}
              style={{
                background: "var(--bg-secondary, #f8fafc)",
                borderRadius: 8,
                padding: "0.6rem",
                minHeight: 200,
                borderTop: `3px solid ${col.color}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <strong style={{ fontSize: "0.85rem" }}>{col.label}</strong>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{colJobs.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {colJobs.map((job) => (
                  <div
                    key={job._id}
                    draggable
                    onDragStart={() => setDraggingId(job._id)}
                    style={{
                      background: "var(--bg-primary, #fff)",
                      border: "1px solid var(--border-default, #e2e8f0)",
                      borderRadius: 6,
                      padding: "0.6rem",
                      cursor: "grab",
                      opacity: draggingId === job._id ? 0.5 : 1,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{job.company}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{job.role}</div>
                    {job.location && <div style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>📍 {job.location}</div>}
                    {job.salary && <div style={{ fontSize: "0.75rem" }}>💰 {job.salary}</div>}
                    {job.url && (
                      <a href={job.url} target="_blank" rel="noreferrer" style={{ fontSize: "0.75rem", display: "block", marginTop: "0.25rem" }}>
                        View posting
                      </a>
                    )}
                    {job.notes && <div style={{ fontSize: "0.75rem", marginTop: "0.25rem", fontStyle: "italic" }}>{job.notes}</div>}
                    <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem" }}>
                      <button className="btn-secondary btn-sm" onClick={() => openEdit(job)} type="button" style={{ padding: "0.2rem 0.5rem", fontSize: "0.72rem" }}>
                        Edit
                      </button>
                      <button className="btn-secondary btn-sm" onClick={() => remove(job._id)} type="button" style={{ padding: "0.2rem 0.5rem", fontSize: "0.72rem" }}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480, width: "100%" }}>
            <h2 style={{ marginTop: 0 }}>{editing ? "Edit Application" : "New Application"}</h2>
            {error && <p style={{ color: "#dc2626", fontSize: "0.85rem" }}>{error}</p>}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <input placeholder="Company *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <input placeholder="Role *" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                {COLUMNS.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
              <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              <input placeholder="Salary range" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
              <input placeholder="Posting URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
              <input type="date" value={form.appliedAt} onChange={(e) => setForm({ ...form, appliedAt: e.target.value })} />
              <textarea placeholder="Notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem", justifyContent: "flex-end" }}>
              <button className="btn-secondary" onClick={() => setShowForm(false)} type="button">Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving} type="button" style={{ width: "auto", padding: "0.5rem 1.2rem" }}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}