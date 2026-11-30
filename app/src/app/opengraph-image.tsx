import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "CV Studio – Build Professional Resumes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#030303",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            CV
          </div>
          <div style={{ fontSize: "32px", fontWeight: 700, letterSpacing: "-0.02em" }}>CV Studio</div>
        </div>
        <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.04em", maxWidth: "900px" }}>
          Build Professional Resumes
        </div>
        <div style={{ marginTop: "24px", fontSize: "28px", color: "rgba(255,255,255,0.68)", maxWidth: "820px" }}>
          ATS-optimised CVs, templates, and one-click PDF export.
        </div>
      </div>
    ),
    size
  );
}
