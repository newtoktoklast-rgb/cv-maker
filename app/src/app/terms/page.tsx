import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using CV Studio.",
};

const sectionStyle = { marginTop: "1.5rem" } as const;
const h2Style = { fontSize: "1.1rem", fontWeight: 600, color: "#fff", margin: "0 0 0.5rem" } as const;
const pStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.75, color: "rgba(255,255,255,0.72)" } as const;

export default function TermsPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#030303", color: "#fff", padding: "3rem 1.25rem 4rem" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <Link href="/" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none", fontSize: "0.9rem" }}>← Back to home</Link>
        <h1 style={{ marginTop: "1rem", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, letterSpacing: "-0.03em" }}>Terms of Service</h1>
        <p style={{ ...pStyle, marginTop: "0.75rem" }}>Last updated: May 1, 2026</p>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Acceptance</h2>
          <p style={pStyle}>By using CV Studio, you agree to these terms. If you do not agree, do not use the service. This template should be reviewed by legal counsel before production launch.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Your account & content</h2>
          <p style={pStyle}>You are responsible for your account credentials and for the content you upload or create. You must have the right to use and upload any documents, images, or information you provide. You retain ownership of your content; you grant CV Studio the limited rights needed to host, process, and display it to provide the service.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Acceptable use</h2>
          <p style={pStyle}>Do not misuse the service, attempt unauthorized access, interfere with security, upload malicious content, or use the service for unlawful activity. We may suspend or terminate accounts that violate these terms or threaten service integrity.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>AI and third-party services</h2>
          <p style={pStyle}>AI-generated suggestions may be inaccurate or incomplete. You are responsible for reviewing all outputs before use. Some features depend on third-party services; their availability and terms may affect the service.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Disclaimers & liability</h2>
          <p style={pStyle}>CV Studio is provided “as is” to the extent permitted by law. We do not guarantee job outcomes, uninterrupted availability, or error-free AI output. To the maximum extent permitted by law, CV Studio’s liability is limited as described in the final production legal terms.</p>
        </div>

        <div style={sectionStyle}>
          <h2 style={h2Style}>Contact</h2>
          <p style={pStyle}>For questions about these terms, contact the CV Studio team at the support email configured for your deployment.</p>
        </div>
      </div>
    </main>
  );
}
