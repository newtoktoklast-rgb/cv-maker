import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How CV Studio collects, uses, and protects your data.",
};

const sectionStyle = { marginTop: "1.5rem" } as const;
const h2Style = { fontSize: "1.1rem", fontWeight: 600, color: "#fff", margin: "0 0 0.5rem" } as const;
const pStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.75, color: "rgba(255,255,255,0.72)" } as const;

export default function PrivacyPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#030303", color: "#fff", padding: "3rem 1.25rem 4rem" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Link href="/" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none", fontSize: "0.9rem" }}>← Back to home</Link>
        <h1 style={{ marginTop: "1rem", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, letterSpacing: "-0.03em" }}>Privacy Policy</h1>
        <p style={{ ...pStyle, marginTop: "0.75rem" }}>Last updated: May 1, 2026</p>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Overview</h2>
          <p style={pStyle}>CV Studio helps you create resumes, cover letters, and manage job-application documents. This policy explains what data we collect, how we use it, and your choices. This template should be reviewed by legal counsel before production launch.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Information we collect</h2>
          <p style={pStyle}>We collect account information (name, email, authentication details), content you provide (CVs, cover letters, uploaded documents, job tracker data), and technical data (IP address, browser/device info, logs) needed to operate and secure the service.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>How we use information</h2>
          <p style={pStyle}>We use data to provide the service, authenticate users, store and process your documents, generate exports, provide AI/MCP features you request, improve reliability, prevent abuse, and communicate important service messages.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Sharing & processors</h2>
          <p style={pStyle}>We may share data with service providers required to run CV Studio, such as hosting, database, file storage (Cloudinary), email delivery, authentication, and AI providers when you use AI features. We do not sell personal data.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Security & retention</h2>
          <p style={pStyle}>We use reasonable technical and organizational measures to protect data, but no system is completely secure. We retain data as long as needed to provide the service, comply with legal obligations, or resolve disputes. You can request deletion of your account/data subject to applicable requirements.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Your rights & contact</h2>
          <p style={pStyle}>Depending on your location, you may have rights to access, correct, export, or delete your personal data. For privacy requests, contact the CV Studio team at the support email configured for your deployment.</p>
        </div>
      </div>
    </main>
  );
}
