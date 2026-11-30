"use client";

import { useState } from "react";
import { getStoredApiKey } from "@/lib/gemini-client";
import { CVData } from "@/lib/types";

interface AtsAnalysis {
  score: number;
  missingKeywords: string[];
  matchedKeywords: string[];
  suggestions: string[];
  strengths: string[];
}

export default function AtsScoreCard({ cv }: { cv: Omit<CVData, "userId"> }) {
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AtsAnalysis | null>(null);

  const analyze = async () => {
    if (!jobDescription.trim()) {
      setError("Paste a job description first.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/ai/ats-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cv,
          jobDescription,
          customApiKey: getStoredApiKey() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data.analysis);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor =
    result == null
      ? "var(--text-secondary)"
      : result.score >= 75
      ? "#16a34a"
      : result.score >= 50
      ? "#ca8a04"
      : "#dc2626";

  return (
    <div className="builder-section" style={{ marginTop: "1.5rem" }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
        <span>ATS Score</span>
        {result && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: "1.5rem",
              fontWeight: 700,
              color: scoreColor,
            }}
          >
            {result.score}/100
          </span>
        )}
      </h3>
      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
        Paste a job description to see how well this CV matches and what to improve.
      </p>
      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste the job description here..."
        rows={6}
        style={{ width: "100%", marginBottom: "0.75rem" }}
      />
      <button
        type="button"
        className="btn-primary"
        onClick={analyze}
        disabled={loading}
        style={{ width: "auto", padding: "0.5rem 1.2rem" }}
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>

      {error && (
        <p style={{ color: "#dc2626", marginTop: "0.75rem", fontSize: "0.85rem" }}>{error}</p>
      )}

      {result && (
        <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {result.strengths.length > 0 && (
            <div>
              <strong style={{ fontSize: "0.85rem" }}>Strengths</strong>
              <ul style={{ margin: "0.25rem 0 0 1.2rem", fontSize: "0.85rem" }}>
                {result.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {result.missingKeywords.length > 0 && (
            <div>
              <strong style={{ fontSize: "0.85rem" }}>Missing keywords</strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem" }}>
                {result.missingKeywords.map((k, i) => (
                  <span
                    key={i}
                    style={{
                      background: "#fee2e2",
                      color: "#991b1b",
                      padding: "0.15rem 0.5rem",
                      borderRadius: 4,
                      fontSize: "0.78rem",
                    }}
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.matchedKeywords.length > 0 && (
            <div>
              <strong style={{ fontSize: "0.85rem" }}>Matched keywords</strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem" }}>
                {result.matchedKeywords.map((k, i) => (
                  <span
                    key={i}
                    style={{
                      background: "#dcfce7",
                      color: "#166534",
                      padding: "0.15rem 0.5rem",
                      borderRadius: 4,
                      fontSize: "0.78rem",
                    }}
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}
          {result.suggestions.length > 0 && (
            <div>
              <strong style={{ fontSize: "0.85rem" }}>Suggestions</strong>
              <ul style={{ margin: "0.25rem 0 0 1.2rem", fontSize: "0.85rem" }}>
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}