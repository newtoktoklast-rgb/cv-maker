import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", background: "#030303", color: "#fff", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div style={{ maxWidth: 520, textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: "0.85rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)" }}>404</p>
        <h1 style={{ marginTop: "0.75rem", fontSize: "2rem", fontWeight: 700 }}>Page not found</h1>
        <p style={{ marginTop: "0.75rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <Link href="/" style={{ display: "inline-block", marginTop: "1.25rem", padding: "0.7rem 1.2rem", borderRadius: 10, background: "#fff", color: "#030303", fontWeight: 600, textDecoration: "none" }}>
          Go home
        </Link>
      </div>
    </main>
  );
}
