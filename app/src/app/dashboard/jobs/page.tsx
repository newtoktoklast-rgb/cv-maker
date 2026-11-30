import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import JobTracker from "@/components/JobTracker";

export default async function JobsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const db = await getDb();
  const jobs = await db
    .collection("job_applications")
    .find({ userId: session.user.id })
    .sort({ updatedAt: -1 })
    .toArray();

  const mapped = jobs.map((j) => ({
    _id: j._id.toString(),
    company: j.company,
    role: j.role,
    status: j.status as any,
    url: j.url || "",
    location: j.location || "",
    salary: j.salary || "",
    notes: j.notes || "",
    appliedAt: j.appliedAt || null,
    createdAt: j.createdAt,
    updatedAt: j.updatedAt,
  }));

  return (
    <div className="dashboard-layout">
      <nav className="dashboard-nav">
        <a href="/dashboard" className="dashboard-nav-brand">
          <div className="dashboard-nav-brand-icon">
            <svg viewBox="0 0 24 24"><path fill="white" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
          </div>
          <span>CV Studio</span>
        </a>
        <div className="dashboard-nav-right">
          <a href="/dashboard" className="btn-secondary btn-sm">← Dashboard</a>
        </div>
      </nav>
      <main style={{ flex: 1, padding: "1.5rem" }}>
        <JobTracker initialJobs={mapped} />
      </main>
    </div>
  );
}