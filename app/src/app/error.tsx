"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main style={{ minHeight: "100vh", background: "#030303", color: "#fff", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div style={{ maxWidth: 520, textAlign: "center" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0 }}>Something went wrong</h1>
        <p style={{ marginTop: "0.75rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          style={{ marginTop: "1.25rem", padding: "0.7rem 1.2rem", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)", background: "#fff", color: "#030303", fontWeight: 600, cursor: "pointer" }}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
