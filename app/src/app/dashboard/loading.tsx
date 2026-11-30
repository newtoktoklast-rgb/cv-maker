export default function Loading() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#030303",
      }}
    >
      <style>{`
        @keyframes cv-logo-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.08); opacity: 0.7; }
        }
        @keyframes cv-logo-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .cv-loading-logo {
          width: 96px;
          height: 96px;
          animation: cv-logo-pulse 1.6s ease-in-out infinite;
        }
        .cv-loading-ring {
          position: absolute;
          width: 120px;
          height: 120px;
          border: 2px solid rgba(255,255,255,0.12);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: cv-logo-spin 1.2s linear infinite;
        }
      `}</style>
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="cv-loading-ring" />
        <img src="/cvmaker_white_line_logo.svg" alt="Loading" className="cv-loading-logo" />
      </div>
    </div>
  );
}