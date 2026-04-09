import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function LandingNav({ onGetStarted }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const links = [
    { href: "/", label: "Home" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/about", label: "About" },
  ];

  const isActive = (href) =>
    href === "/" ? location.pathname === "/" : location.pathname === href;

  const handleGetStarted = () => {
    if (onGetStarted) {
      onGetStarted();
    } else {
      navigate("/?login=true");
    }
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: scrolled ? "rgba(249, 247, 243, 0.96)" : "var(--color-cream)",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: `1px solid ${scrolled ? "var(--color-cream-dark)" : "transparent"}`,
        transition: "all 0.25s ease",
      }}
    >
      <nav
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "0 24px",
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexShrink: 0,
          }}
        >
          <img src="/icons/icon-192.png" alt="NutriLog" style={{ width: "28px", height: "28px", borderRadius: "6px" }} />
        </Link>

        {/* Desktop links */}
        <div
          className="hidden sm:flex"
          style={{ alignItems: "center", gap: "28px" }}
        >
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                style={{
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  fontWeight: active ? 600 : 400,
                  color: active ? "var(--color-forest)" : "var(--color-bark-muted)",
                  borderBottom: `2px solid ${active ? "var(--color-forest)" : "transparent"}`,
                  paddingBottom: "2px",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.color = "var(--color-bark)";
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.color = "var(--color-bark-muted)";
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: CTA + Hamburger */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
          <button
            onClick={handleGetStarted}
            style={{
              background: "var(--color-forest)",
              color: "white",
              border: "none",
              borderRadius: "50px",
              padding: "8px 20px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "opacity 0.2s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Get Started
          </button>

          {/* Hamburger — visible only on mobile */}
          <button
            className="sm:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "6px",
              display: "flex",
              flexDirection: "column",
              gap: "5px",
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: "22px",
                  height: "2px",
                  background: "var(--color-bark)",
                  borderRadius: "2px",
                  transition: "all 0.3s ease",
                  transform: menuOpen
                    ? i === 0
                      ? "translateY(7px) rotate(45deg)"
                      : i === 2
                      ? "translateY(-7px) rotate(-45deg)"
                      : "scaleX(0)"
                    : "none",
                  opacity: menuOpen && i === 1 ? 0 : 1,
                  transformOrigin: "center",
                }}
              />
            ))}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          style={{
            borderTop: "1px solid var(--color-cream-dark)",
            padding: "8px 24px 16px",
            background: "var(--color-cream)",
            animation: "slide-up 0.2s ease-out",
          }}
        >
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                style={{
                  display: "block",
                  textDecoration: "none",
                  padding: "13px 0",
                  fontSize: "1rem",
                  fontWeight: active ? 600 : 400,
                  color: active ? "var(--color-forest)" : "var(--color-bark)",
                  borderBottom: "1px solid var(--color-cream-dark)",
                }}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            onClick={handleGetStarted}
            style={{
              marginTop: "14px",
              width: "100%",
              background: "var(--color-forest)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              padding: "13px",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Get Started →
          </button>
        </div>
      )}
    </header>
  );
}
