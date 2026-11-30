import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CVPreview from "@/components/CVPreview";
import { dummyCVData, type TemplateId } from "@/lib/types";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");

  return (
    <>
      <div className="auth-background" style={{ background: "#030303" }}>
        <div className="auth-grid-overlay" />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.08) 0%, transparent 22%), radial-gradient(circle at 20% 28%, rgba(99,102,241,0.22) 0%, transparent 30%), radial-gradient(circle at 80% 72%, rgba(244,63,94,0.18) 0%, transparent 28%)",
            pointerEvents: "none",
          }}
        />
      </div>

      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <div className="auth-logo-icon" style={{ width: 28, height: 28, borderRadius: 6, background: "#ffffff" }}>
            <svg viewBox="0 0 24 24" style={{ width: 14, height: 14 }}>
              <path fill="#030303" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
            </svg>
          </div>
          <span style={{ fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1rem", color: "var(--text-primary)" }}>
            CV Studio
          </span>
          <span
            style={{
              marginLeft: 6,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.08)",
              padding: "2px 8px",
              fontSize: 9,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#fff",
            }}
          >
            Beta
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <Link href="/sign-in" className="btn-secondary" style={{ width: "auto", padding: "0.45rem 1rem", fontSize: "0.82rem" }}>
            Sign in
          </Link>
          <Link href="/sign-up" className="btn-primary" style={{ width: "auto", padding: "0.45rem 1.1rem", fontSize: "0.82rem" }}>
            Get started
          </Link>
        </div>
      </nav>

      <main className="landing-container" style={{ paddingTop: "7rem" }}>
        <div style={{ width: "100%", maxWidth: 1280, margin: "0 auto", display: "grid", gap: "2.5rem", gridTemplateColumns: "minmax(0,1.05fr) minmax(320px,0.95fr)", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", textAlign: "left" }}>
            <h1
              style={{
                fontSize: "clamp(3rem, 7vw, 7rem)",
                lineHeight: 0.94,
                letterSpacing: "-0.045em",
                fontWeight: 800,
                margin: 0,
                background: "linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.72) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              Build CVs.
              <br />
              <span style={{ fontWeight: 900 }}>Get hired.</span>
            </h1>
            <p
              style={{
                marginTop: "1.5rem",
                maxWidth: 560,
                fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.72)",
              }}
            >
              Craft a polished, professional resume in minutes. Live A4 preview, multiple templates, ATS scoring, and one-click PDF export.
            </p>
            <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <Link href="/sign-up">
                <button className="btn-primary" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem", minWidth: 148 }}>
                  Start building
                </button>
              </Link>
              <Link href="/sign-in">
                <button className="btn-secondary" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem", minWidth: 148 }}>
                  Sign in
                </button>
              </Link>
            </div>
            <div style={{ marginTop: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ display: "flex", marginLeft: -8 }}>
                {["Modern", "Classic", "Executive"].map((t, i) => (
                  <span
                    key={t}
                    style={{
                      marginLeft: i === 0 ? 0 : -8,
                      display: "grid",
                      placeItems: "center",
                      width: 32,
                      height: 32,
                      borderRadius: 9999,
                      border: "1px solid #030303",
                      background: "#ffffff",
                      color: "#030303",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {t[0]}
                  </span>
                ))}
              </div>
              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#fff", margin: 0 }}>3 templates</p>
                <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.5)", margin: 0 }}>ready to use</p>
              </div>
            </div>
          </div>

          <style>{`
            .landing-cv-preview .cv-preview-scroll { max-height: none !important; overflow: visible !important; padding: 0 !important; background: transparent !important; }
            .landing-cv-preview .cv-preview-wrapper { box-shadow: none; }
          `}</style>
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 560,
              height: 360,
              margin: "0 auto",
              overflow: "visible",
            }}
          >
            <div style={{ position: "relative", width: "100%", maxWidth: 560, height: 520, margin: "0 auto" }}>
              {[
                { id: "classic", rotate: -6, x: 40, y: 0, z: 1 },
                { id: "executive", rotate: -2, x: 20, y: 24, z: 2 },
                { id: "modern", rotate: 0, x: 0, y: 48, z: 3 },
              ].map((card) => (
                <div
                  key={card.id}
                  style={{
                    position: "absolute",
                    left: card.x,
                    top: card.y,
                    zIndex: card.z,
                    width: 794,
                    height: 520,
                    transform: `rotate(${card.rotate}deg) scale(0.42)`,
                    transformOrigin: "top left",
                    borderRadius: 16,
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.12)",
                    boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
                    background: "rgba(255,255,255,0.02)",
                    pointerEvents: "none",
                  }}
                  className="landing-cv-preview"
                >
                  <CVPreview data={{ ...dummyCVData, userId: "", templateId: card.id as TemplateId }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <section style={{ width: "100%", maxWidth: 1280, margin: "6rem auto 0" }}>
          <p style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.22em", color: "rgba(255,255,255,0.45)", margin: 0 }}>Services available</p>
          <h2 style={{ marginTop: "0.75rem", fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, letterSpacing: "-0.03em", color: "#fff", maxWidth: 720 }}>
            Everything needed to build, tailor, and export a resume.
          </h2>
          <div style={{ marginTop: "2rem", display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {[
              { title: "Live A4 preview", desc: "See every change instantly on a print-perfect page." },
              { title: "Multiple templates", desc: "Modern, classic, executive, and more — switch in one click." },
              { title: "ATS scoring", desc: "Paste a job description and see how well your CV matches." },
              { title: "One-click PDF", desc: "Export a clean, print-ready PDF in seconds." },
            ].map((f) => (
              <div
                key={f.title}
                style={{
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                  padding: "1.25rem",
                }}
              >
                <h3 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600, color: "#fff" }}>{f.title}</h3>
                <p style={{ marginTop: "0.5rem", fontSize: "0.875rem", lineHeight: 1.6, color: "rgba(255,255,255,0.6)", margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ width: "100%", maxWidth: 1280, margin: "6rem auto 0" }}>
          <p style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.22em", color: "rgba(255,255,255,0.45)", margin: 0 }}>Templates</p>
          <h2 style={{ marginTop: "0.75rem", fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, letterSpacing: "-0.03em", color: "#fff", maxWidth: 720 }}>
            Pick a template, make it yours.
          </h2>
          <div style={{ marginTop: "2rem", display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            {[
              { id: "modern", name: "Swiss Modernist", desc: "Asymmetric grid with skill bars. Ideal for engineers and designers." },
              { id: "classic", name: "Editorial Monograph", desc: "Literary serif typography with refined margins. For executives and academics." },
              { id: "executive", name: "Executive Minimalist", desc: "Dual-column structure with structured skill chips. Built for leadership roles." },
              { id: "minimalist", name: "Clean Minimal", desc: "Whitespace-first layout that lets content breathe." },
              { id: "creative", name: "Creative Accent", desc: "Bold color accents for portfolios and creative roles." },
              { id: "technical", name: "Technical", desc: "Monospace details for developers and data roles." },
            ].map((t) => (
              <div
                key={t.id}
                style={{
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                  padding: "1rem",
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                  <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 600, color: "#fff" }}>{t.name}</h3>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.18em" }}>{t.id}</span>
                </div>
                <div
                  style={{
                    position: "relative",
                    height: 260,
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(0,0,0,0.25)",
                    overflow: "hidden",
                    marginBottom: "0.75rem",
                  }}
                >
                  <div className="landing-cv-preview" style={{ transform: "scale(0.24)", transformOrigin: "top left", width: 794, height: 420, pointerEvents: "none" }}>
                    <CVPreview data={{ ...dummyCVData, userId: "", templateId: t.id as TemplateId }} />
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.5, color: "rgba(255,255,255,0.6)" }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ width: "100%", maxWidth: 1280, margin: "6rem auto 0", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 700, letterSpacing: "-0.03em", color: "#fff" }}>
            Ready when you are
          </h2>
          <p style={{ marginTop: "0.75rem", fontSize: "1rem", color: "rgba(255,255,255,0.6)" }}>
            Build a resume now, or open the dashboard to manage your documents.
          </p>
          <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0.75rem" }}>
            <Link href="/sign-up">
              <button className="btn-primary" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}>Start building</button>
            </Link>
            <Link href="/dashboard">
              <button className="btn-secondary" style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}>Open dashboard</button>
            </Link>
          </div>
        </section>

        <footer style={{ width: "100%", maxWidth: 1280, margin: "6rem auto 0", padding: "2rem 0", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem" }}>
          <span>© 2026 CV Studio. All rights reserved.</span>
          <span>Built for modern job seekers.</span>
        </footer>
      </main>
    </>
  );
}