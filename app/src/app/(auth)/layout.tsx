import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="auth-background">
        <div className="auth-grid-overlay" />
      </div>
      <div className="auth-container">
        <Link href="/" className="auth-back-link">← Back to home</Link>
        {children}
      </div>
    </>
  );
}
