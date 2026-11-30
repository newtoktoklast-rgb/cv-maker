"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const user = session?.user;
  const email = user?.email || "";

  const sendCode = async () => {
    setSending(true);
    setStatus(null);
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
      if (res.error) throw new Error(res.error.message || "Failed to send code");
      setStatus("Verification code sent. Check server logs (dev) or your email.");
    } catch (e: any) {
      setStatus(e.message || "Failed to send code");
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async () => {
    setVerifying(true);
    setStatus(null);
    try {
      const res = await authClient.emailOtp.verifyEmail({ email, otp: code });
      if (res.error) throw new Error(res.error.message || "Verification failed");
      setStatus("Email verified successfully.");
    } catch (e: any) {
      setStatus(e.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <nav className="dashboard-nav">
        <Link href="/dashboard" className="dashboard-nav-brand">
          <div className="dashboard-nav-brand-icon" style={{ background: "#030303", padding: 4 }}>
            <img src="/cvmaker_white_line_logo.svg" alt="CV Studio" style={{ width: "100%", height: "100%" }} />
          </div>
          <span>CV Studio</span>
        </Link>
        <div className="dashboard-nav-right">
          <Link href="/dashboard" className="btn-secondary btn-sm">Back</Link>
        </div>
      </nav>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1>Settings</h1>
            <p>Manage your account and verification.</p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: "1.5rem", maxWidth: 520, marginBottom: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>Linked accounts</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            Link a Google account to sign in with Google using this profile.
          </p>
          <button
            className="btn-secondary"
            onClick={async () => {
              try {
                await authClient.$fetch("/link-social", { method: "POST", body: { provider: "google", callbackURL: "/dashboard/settings" } });
              } catch (e: any) {
                setStatus(e.message || "Failed to link account");
              }
            }}
            style={{ width: "auto", padding: "0.5rem 1rem", marginTop: "0.75rem" }}
          >
            Link Google account
          </button>
        </div>

        <div className="glass-card" style={{ padding: "1.5rem", maxWidth: 520 }}>
          <h3 style={{ marginTop: 0 }}>Email verification</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            Account: {email || "Not signed in"}
          </p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            Status: {user?.emailVerified ? "Verified" : "Not verified"}
          </p>
          {!user?.emailVerified && (
            <>
              <button className="btn-primary" onClick={sendCode} disabled={sending} style={{ width: "auto", padding: "0.5rem 1rem", marginTop: "0.75rem" }}>
                {sending ? "Sending..." : "Send verification code"}
              </button>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                <input
                  className="form-input"
                  placeholder="Enter code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <button className="btn-secondary" onClick={verifyCode} disabled={verifying} style={{ width: "auto", padding: "0.5rem 1rem" }}>
                  {verifying ? "Verifying..." : "Verify"}
                </button>
              </div>
            </>
          )}
          {status && <p style={{ marginTop: "0.75rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>{status}</p>}
        </div>
      </main>
    </div>
  );
}