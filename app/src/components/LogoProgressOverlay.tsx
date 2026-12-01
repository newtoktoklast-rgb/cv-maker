"use client";

interface Props {
  open: boolean;
  label: string;
  percent: number;
}

export default function LogoProgressOverlay({ open, label, percent }: Props) {
  if (!open) return null;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 120000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(3,3,3,0.72)",
        backdropFilter: "blur(6px)",
        padding: "1.5rem",
      }}
      role="status"
      aria-live="polite"
      aria-label={`${label} ${clamped}%`}
    >
      <style>{`
        @keyframes cv-progress-draw {
          0% { stroke-dashoffset: 1000; opacity: 0.35; }
          50% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 1000; opacity: 0.35; }
        }
        .cv-progress-logo { width: 120px; height: 120px; }
        .cv-progress-logo path, .cv-progress-logo circle {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: cv-progress-draw 2.4s ease-in-out infinite;
        }
      `}</style>
      <div style={{ width: "min(92vw, 360px)", textAlign: "center" }}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" className="cv-progress-logo" aria-hidden="true">
          <g stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
            <path d="M139 104h171l62 62v95" />
            <path d="M139 104c-19 0-34 15-34 34v218" />
            <path d="M310 104v43c0 11 9 20 20 20h42" />
            <circle cx="218" cy="203" r="29" />
            <path d="M164 282c5-34 25-52 54-52s49 18 54 52h-108Z" />
            <path d="M163 318h145M163 350h121M163 382h94" />
            <path d="m320 342 92-133c9-13 27-16 40-7 13 9 16 27 7 40l-92 133-55 34 8-67Z" />
            <path d="m367 275 46 32M320 342l47 33" />
            <path d="M412 209l20-29c9-13 27-16 40-7 13 9 16 27 7 40l-20 29" />
            <path d="M93 268c-40 28-64 66-64 108 0 77 99 111 225 111 100 0 184-24 229-64" />
            <path d="M76 321c-12 18-18 37-18 56 0 53 62 82 151 91" />
          </g>
        </svg>
        <p style={{ margin: "1rem 0 0.35rem", fontSize: "0.95rem", fontWeight: 600, color: "#fff" }}>{label}</p>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "rgba(255,255,255,0.65)" }}>{clamped}%</p>
        <div style={{ marginTop: "0.75rem", height: 6, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ width: `${clamped}%`, height: "100%", background: "#fff", transition: "width 0.2s ease" }} />
        </div>
      </div>
    </div>
  );
}
