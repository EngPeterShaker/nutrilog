import { Link } from "react-router-dom";

export default function LandingFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-cream-dark)",
        padding: "32px 24px",
        maxWidth: "960px",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <img src="/icons/icon-192.png" alt="NutriLog" style={{ width: "24px", height: "24px", borderRadius: "5px" }} />
          <span style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)", fontSize: "0.95rem" }}>
            NutriLog
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {[
            { to: "/", label: "Home" },
            { to: "/how-it-works", label: "How It Works" },
            { to: "/about", label: "About" },
            { to: "/privacy", label: "Privacy" },
            { to: "/terms", label: "Terms" },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                textDecoration: "none",
                fontSize: "0.8rem",
                color: "var(--color-bark-muted)",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p style={{ fontSize: "0.75rem", color: "var(--color-bark-muted)", margin: 0 }}>
          AI-estimated values only — not medical advice.
        </p>
      </div>
    </footer>
  );
}
