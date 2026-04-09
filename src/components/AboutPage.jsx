import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LandingNav from "./LandingNav";
import LandingFooter from "./LandingFooter";

// ─── Scroll fade-in ───
function FadeIn({ children, delay = 0, style = {} }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.12 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── Stat callout ───
function Stat({ value, label }) {
  return (
    <div style={{ textAlign: "center", padding: "24px 20px" }}>
      <p
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(2rem, 5vw, 3rem)",
          fontWeight: 400,
          color: "var(--color-forest)",
          letterSpacing: "-0.03em",
          margin: "0 0 6px",
          lineHeight: 1,
        }}
      >
        {value}
      </p>
      <p style={{ fontSize: "0.8rem", color: "var(--color-bark-muted)", margin: 0, lineHeight: 1.4, maxWidth: "140px", marginLeft: "auto", marginRight: "auto" }}>
        {label}
      </p>
    </div>
  );
}

// ─── Value card ───
function ValueCard({ icon, title, desc, delay = 0 }) {
  return (
    <FadeIn delay={delay}>
      <div
        style={{
          background: "white",
          border: "1px solid var(--color-cream-dark)",
          borderRadius: "18px",
          padding: "24px",
          height: "100%",
        }}
      >
        <span style={{ fontSize: "1.5rem", display: "block", marginBottom: "12px" }}>{icon}</span>
        <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--color-bark)", margin: "0 0 8px" }}>{title}</h3>
        <p style={{ fontSize: "0.82rem", lineHeight: 1.65, color: "var(--color-bark-muted)", margin: 0 }}>{desc}</p>
      </div>
    </FadeIn>
  );
}

// ─── Tech badge ───
function TechBadge({ name, role, color }) {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        borderRadius: "12px",
        padding: "14px 18px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-bark)" }}>{name}</span>
      <span style={{ fontSize: "0.72rem", color: "var(--color-bark-muted)" }}>{role}</span>
    </div>
  );
}

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <div style={{ background: "var(--color-cream)", minHeight: "100vh" }}>
      <LandingNav />

      {/* Hero */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "64px 24px 56px",
          animation: "slide-up 0.5s ease-out",
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "var(--color-forest-light)",
            color: "var(--color-forest)",
            fontSize: "0.75rem",
            fontWeight: 600,
            padding: "5px 14px",
            borderRadius: "50px",
            marginBottom: "20px",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          About NutriLog
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "32px",
            alignItems: "center",
          }}
          className="sm:grid-cols-2"
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(2rem, 5vw, 3rem)",
                fontWeight: 400,
                color: "var(--color-forest)",
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
                margin: "0 0 20px",
              }}
            >
              Built for the{" "}
              <span style={{ fontStyle: "italic", color: "var(--color-amber)" }}>
                curious eater
              </span>
            </h1>
            <p
              style={{
                fontSize: "0.95rem",
                lineHeight: 1.75,
                color: "var(--color-bark-muted)",
                margin: 0,
              }}
            >
              NutriLog started from a simple frustration: we couldn't find a nutrition tracker that showed us the full picture of fat — not just total grams, but the subtypes that actually matter to health.
            </p>
          </div>

          {/* Decorative quote */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-cream-dark)",
              borderRadius: "20px",
              padding: "28px",
              boxShadow: "0 4px 20px rgba(44, 36, 24, 0.05)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "1.05rem",
                fontStyle: "italic",
                color: "var(--color-bark)",
                lineHeight: 1.65,
                margin: "0 0 16px",
              }}
            >
              "You can't optimise what you don't measure. Most people have no idea their omega-6:omega-3 ratio is 15:1 when it should be closer to 4:1."
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "var(--color-forest-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1rem",
                }}
              >
                🥗
              </div>
              <span style={{ fontSize: "0.78rem", color: "var(--color-bark-muted)", fontWeight: 500 }}>
                The NutriLog team
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section
        style={{
          background: "var(--color-amber-light)",
          borderTop: "1px solid var(--color-cream-dark)",
          borderBottom: "1px solid var(--color-cream-dark)",
          padding: "56px 24px",
        }}
      >
        <FadeIn>
          <div style={{ maxWidth: "960px", margin: "0 auto" }}>
            <p
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "var(--color-amber)",
                marginBottom: "10px",
              }}
            >
              The problem we're solving
            </p>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(1.6rem, 4vw, 2.3rem)",
                fontWeight: 400,
                color: "#7A5A1A",
                letterSpacing: "-0.02em",
                margin: "0 0 24px",
                maxWidth: "600px",
                lineHeight: 1.25,
              }}
            >
              Most people are unknowingly over-consuming omega-6 fats
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "16px",
                marginBottom: "28px",
              }}
            >
              {[
                { value: "15:1", label: "Average Western omega-6:omega-3 ratio" },
                { value: "4:1", label: "Recommended maximum ratio for health" },
                { value: "1:1", label: "Optimal ratio found in traditional diets" },
              ].map((s) => (
                <div
                  key={s.value}
                  style={{
                    background: "rgba(255,255,255,0.6)",
                    borderRadius: "14px",
                    padding: "20px",
                    border: "1px solid rgba(212, 148, 58, 0.2)",
                  }}
                >
                  <p
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "2rem",
                      fontWeight: 400,
                      color: "var(--color-amber)",
                      margin: "0 0 4px",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {s.value}
                  </p>
                  <p style={{ fontSize: "0.78rem", color: "#7A5A1A", margin: 0, lineHeight: 1.5 }}>{s.label}</p>
                </div>
              ))}
            </div>

            <p
              style={{
                fontSize: "0.88rem",
                lineHeight: 1.75,
                color: "#7A5A1A",
                maxWidth: "600px",
                margin: 0,
              }}
            >
              Mainstream calorie trackers don't show you this. They'll give you total fat, maybe saturated fat — but omega-3 and omega-6 are invisible. We built NutriLog to make this ratio visible, trackable, and actionable for anyone.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* Values */}
      <section style={{ maxWidth: "960px", margin: "0 auto", padding: "64px 24px" }}>
        <FadeIn>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <p
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "var(--color-amber)",
                marginBottom: "8px",
              }}
            >
              What we stand for
            </p>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(1.5rem, 3.5vw, 2rem)",
                fontWeight: 400,
                color: "var(--color-forest)",
                letterSpacing: "-0.02em",
                margin: 0,
              }}
            >
              Our values
            </h2>
          </div>
        </FadeIn>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "14px",
          }}
        >
          <ValueCard
            icon="🔍"
            title="Radical transparency"
            desc="Every AI estimate comes with a confidence score. We never hide uncertainty. The 'EDITED' badge shows exactly where you've overridden the AI."
            delay={0}
          />
          <ValueCard
            icon="🔐"
            title="Your data, yours"
            desc="Row-level security means only you can access your entries. Export everything as CSV or JSON anytime. Delete your account and all data permanently — no questions asked."
            delay={80}
          />
          <ValueCard
            icon="⚡"
            title="Speed over friction"
            desc="A meal log that takes 3 minutes is a meal log you stop using. We've obsessed over the logging flow to get it under 15 seconds for common meals."
            delay={160}
          />
          <ValueCard
            icon="🧠"
            title="Honest about AI"
            desc="AI is good at pattern recognition and bad at precision measurement. We use it for what it excels at, and we're upfront about its limits. Never trust a calorie estimate more than a food scale."
            delay={240}
          />
        </div>
      </section>

      {/* Built with */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "0 24px 64px",
        }}
      >
        <FadeIn>
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-cream-dark)",
              borderRadius: "20px",
              padding: "36px",
            }}
          >
            <div style={{ marginBottom: "24px" }}>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "var(--color-bark-muted)",
                  marginBottom: "8px",
                }}
              >
                Built with
              </p>
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.5rem",
                  fontWeight: 400,
                  color: "var(--color-forest)",
                  letterSpacing: "-0.02em",
                  margin: 0,
                }}
              >
                Open tools, no magic
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: "10px",
                marginBottom: "24px",
              }}
            >
              <TechBadge name="Anthropic Claude" role="AI food analysis" />
              <TechBadge name="Supabase" role="Database & auth" />
              <TechBadge name="Vercel" role="Hosting & functions" />
              <TechBadge name="React + Vite" role="Frontend" />
              <TechBadge name="USDA FoodData" role="Reference nutrition data" />
              <TechBadge name="Tailwind CSS" role="Styling" />
            </div>

            <p
              style={{
                fontSize: "0.82rem",
                lineHeight: 1.7,
                color: "var(--color-bark-muted)",
                margin: 0,
                borderTop: "1px solid var(--color-cream-dark)",
                paddingTop: "20px",
              }}
            >
              NutriLog is a small, focused product built by a team that eats food and believes in data ownership. We use the Anthropic Claude API for AI analysis — Anthropic does not retain your food data for model training. All other data lives in your Supabase database, in a region you can choose, protected by row-level security policies.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* Honesty note */}
      <section style={{ maxWidth: "960px", margin: "0 auto", padding: "0 24px 64px" }}>
        <FadeIn>
          <div
            style={{
              borderLeft: "3px solid var(--color-forest)",
              paddingLeft: "24px",
            }}
          >
            <p
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--color-forest)",
                marginBottom: "8px",
              }}
            >
              Important disclaimer
            </p>
            <p
              style={{
                fontSize: "0.88rem",
                lineHeight: 1.75,
                color: "var(--color-bark-muted)",
                margin: 0,
                maxWidth: "600px",
              }}
            >
              NutriLog is a personal tracking tool, not a medical device. AI-estimated macros are educated approximations — not lab-measured values. The omega-6:omega-3 ratio insights are directional, not diagnostic. If you're managing a health condition or following clinical dietary advice, work with a registered dietitian and use verified nutritional sources.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* CTA */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "0 24px 80px",
          textAlign: "center",
        }}
      >
        <FadeIn>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
              fontWeight: 400,
              color: "var(--color-forest)",
              letterSpacing: "-0.02em",
              margin: "0 0 12px",
            }}
          >
            Start tracking your fat ratios today
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--color-bark-muted)", margin: "0 0 28px" }}>
            Free to use. Your data stays yours.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => navigate("/?login=true")}
              style={{
                background: "var(--color-forest)",
                color: "white",
                border: "none",
                borderRadius: "14px",
                padding: "14px 36px",
                fontSize: "0.9rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Get Started Free →
            </button>
            <button
              onClick={() => navigate("/how-it-works")}
              style={{
                background: "white",
                color: "var(--color-bark)",
                border: "1px solid var(--color-cream-dark)",
                borderRadius: "14px",
                padding: "14px 36px",
                fontSize: "0.9rem",
                fontWeight: 500,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              See How It Works
            </button>
          </div>
        </FadeIn>
      </section>

      <LandingFooter />
    </div>
  );
}
