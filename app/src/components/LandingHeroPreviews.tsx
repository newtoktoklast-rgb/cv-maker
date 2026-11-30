"use client";

import dynamic from "next/dynamic";
import { dummyCVData, type TemplateId } from "@/lib/types";

const CVPreview = dynamic(() => import("@/components/CVPreview"), {
  ssr: false,
  loading: () => (
    <div style={{ width: "100%", height: "100%", background: "rgba(255,255,255,0.03)" }} />
  ),
});

const cards = [
  { id: "classic", rotate: -6, x: 40, y: 0, z: 1 },
  { id: "executive", rotate: -2, x: 20, y: 24, z: 2 },
  { id: "modern", rotate: 0, x: 0, y: 48, z: 3 },
] as const;

export default function LandingHeroPreviews() {
  return (
    <>
      <style>{`
        .landing-cv-preview .cv-preview-scroll { max-height: none !important; overflow: visible !important; padding: 0 !important; background: transparent !important; }
        .landing-cv-preview .cv-preview-wrapper { box-shadow: none; }
      `}</style>
      <div
        className="landing-hero-cards"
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
        {cards.map((card) => (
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
    </>
  );
}
