import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LandingNav from "./LandingNav";
import LandingFooter from "./LandingFooter";

// ─── Scroll-triggered fade in ───
function FadeIn({ children, delay = 0, style = {} }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── Step card with side visual ───
function StepCard({ number, title, desc, visual, reverse = false }) {
  return (
    <FadeIn>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "28px",
          padding: "40px 0",
          borderBottom: "1px solid var(--color-cream-dark)",
        }}
        className="sm:grid-cols-2"
      >
        <div
          style={{
            order: reverse ? 1 : 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "3.5rem",
              lineHeight: 1,
              color: "var(--color-cream-dark)",
              fontWeight: 400,
              letterSpacing: "-0.03em",
            }}
          >
            {number}
          </span>
          <h3
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "1.5rem",
              fontWeight: 400,
              color: "var(--color-forest)",
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </h3>
          <p
            style={{
              fontSize: "0.9rem",
              lineHeight: 1.7,
              color: "var(--color-bark-muted)",
              margin: 0,
              maxWidth: "360px",
            }}
          >
            {desc}
          </p>
        </div>
        <div style={{ order: reverse ? 0 : 1, display: "flex", justifyContent: "center" }}>
          {visual}
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Mock UI: Input ───
function MockInput() {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        borderRadius: "20px",
        padding: "20px",
        width: "100%",
        maxWidth: "280px",
        boxShadow: "0 4px 20px rgba(44, 36, 24, 0.07)",
      }}
    >
      <p style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-bark-muted)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Log Food
      </p>
      <div
        style={{
          background: "var(--color-cream)",
          border: "1px solid var(--color-cream-dark)",
          borderRadius: "12px",
          padding: "12px",
          fontSize: "0.8rem",
          color: "var(--color-bark-muted)",
          marginBottom: "10px",
          minHeight: "52px",
        }}
      >
        "grilled salmon fillet, medium size, with roasted broccoli..."
      </div>
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "10px",
        }}
      >
        <div
          style={{
            flex: 1,
            background: "var(--color-cream)",
            border: "1.5px dashed var(--color-cream-dark)",
            borderRadius: "10px",
            padding: "10px",
            textAlign: "center",
            fontSize: "0.7rem",
            color: "var(--color-bark-muted)",
          }}
        >
          📷 Photo
        </div>
        <div
          style={{
            flex: 2,
            background: "var(--color-forest)",
            borderRadius: "10px",
            padding: "10px",
            textAlign: "center",
            fontSize: "0.7rem",
            color: "white",
            fontWeight: 600,
          }}
        >
          Analyze with AI →
        </div>
      </div>
    </div>
  );
}

// ─── Mock UI: Analysis result ───
function MockAnalysis() {
  const pills = [
    { label: "Calories", value: "520", color: "#D4943A" },
    { label: "Protein", value: "38g", color: "#5B8C5A" },
    { label: "Total Fat", value: "22g", color: "#C47A3A" },
    { label: "MUFA", value: "11g", color: "#8B9E3A" },
    { label: "ω-3", value: "3.1g", color: "#3A7B9E" },
    { label: "ω-6", value: "2.4g", color: "#6A7B3E" },
  ];
  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        borderRadius: "20px",
        padding: "20px",
        width: "100%",
        maxWidth: "280px",
        boxShadow: "0 4px 20px rgba(44, 36, 24, 0.07)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-bark)", margin: 0 }}>Grilled Salmon Bowl</p>
        <span style={{ fontSize: "0.65rem", padding: "3px 8px", borderRadius: "20px", background: "var(--color-forest-light)", color: "var(--color-forest)", fontWeight: 600 }}>
          HIGH ✓
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {pills.map((p) => (
          <div
            key={p.label}
            style={{
              fontSize: "0.7rem",
              padding: "4px 9px",
              borderRadius: "8px",
              background: `color-mix(in srgb, ${p.color} 12%, white)`,
              color: p.color,
              fontWeight: 600,
              display: "flex",
              gap: "4px",
              alignItems: "center",
            }}
          >
            <div style={{ width: "5px", height: "5px", borderRadius: "2px", background: p.color }} />
            {p.label} {p.value}
          </div>
        ))}
      </div>
      <p style={{ fontSize: "0.65rem", color: "var(--color-bark-muted)", marginTop: "10px", margin: "10px 0 0" }}>
        Tap any value to edit before logging
      </p>
    </div>
  );
}

// ─── Mock UI: Dashboard ───
function MockDashboard() {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        borderRadius: "20px",
        padding: "20px",
        width: "100%",
        maxWidth: "280px",
        boxShadow: "0 4px 20px rgba(44, 36, 24, 0.07)",
      }}
    >
      <p style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-bark-muted)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Today — Apr 9
      </p>
      {/* Progress bars */}
      {[
        { label: "Calories", pct: 72, color: "#D4943A", val: "1,440 / 2,000" },
        { label: "Protein", pct: 88, color: "#5B8C5A", val: "132 / 150g" },
        { label: "Fat", pct: 54, color: "#C47A3A", val: "38 / 70g" },
      ].map((item) => (
        <div key={item.label} style={{ marginBottom: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
            <span style={{ fontSize: "0.7rem", color: "var(--color-bark-muted)" }}>{item.label}</span>
            <span style={{ fontSize: "0.7rem", color: "var(--color-bark-muted)" }}>{item.val}</span>
          </div>
          <div style={{ height: "5px", background: "var(--color-cream-dark)", borderRadius: "3px", overflow: "hidden" }}>
            <div style={{ width: `${item.pct}%`, height: "100%", background: item.color, borderRadius: "3px" }} />
          </div>
        </div>
      ))}
      {/* Fat breakdown bar */}
      <p style={{ fontSize: "0.65rem", color: "var(--color-bark-muted)", marginTop: "12px", marginBottom: "6px" }}>Fat breakdown</p>
      <div style={{ height: "8px", borderRadius: "4px", overflow: "hidden", display: "flex" }}>
        {[
          { pct: 32, color: "#B85C4A" },
          { pct: 29, color: "#8B9E3A" },
          { pct: 21, color: "#4A8B8C" },
          { pct: 18, color: "#8B4A4A" },
        ].map((seg, i) => (
          <div key={i} style={{ width: `${seg.pct}%`, background: seg.color }} />
        ))}
      </div>
    </div>
  );
}

// ─── Mock UI: Trends chart ───
function MockTrends() {
  const points = [1800, 2100, 1650, 2300, 1900, 2050, 1750];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const normalize = (v) => 1 - (v - min) / (max - min);
  const w = 220, h = 80, pad = 10;
  const xs = points.map((_, i) => pad + (i / (points.length - 1)) * (w - pad * 2));
  const ys = points.map((p) => pad + normalize(p) * (h - pad * 2));
  const d = xs.map((x, i) => `${i === 0 ? "M" : "L"} ${x} ${ys[i]}`).join(" ");

  return (
    <div
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        borderRadius: "20px",
        padding: "20px",
        width: "100%",
        maxWidth: "280px",
        boxShadow: "0 4px 20px rgba(44, 36, 24, 0.07)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-bark)", margin: 0 }}>7-day Calories</p>
        <span style={{ fontSize: "0.65rem", color: "var(--color-bark-muted)" }}>avg 1,936</span>
      </div>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
        {/* Area fill */}
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3D5A3E" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#3D5A3E" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${d} L ${xs[xs.length - 1]} ${h} L ${xs[0]} ${h} Z`}
          fill="url(#areaGrad)"
        />
        <path d={d} fill="none" stroke="#3D5A3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {xs.map((x, i) => (
          <circle key={i} cx={x} cy={ys[i]} r="3" fill="#3D5A3E" />
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} style={{ fontSize: "0.6rem", color: "var(--color-bark-muted)", width: "14px", textAlign: "center" }}>{d}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Nutrient grid ───
const NUTRIENTS = [
  { label: "Calories", color: "#D4943A" },
  { label: "Protein", color: "#5B8C5A" },
  { label: "Total Fat", color: "#C47A3A" },
  { label: "Saturated Fat", color: "#B85C4A" },
  { label: "MUFA", color: "#8B9E3A" },
  { label: "PUFA", color: "#4A8B8C" },
  { label: "Trans Fat", color: "#8B4A4A" },
  { label: "Omega-3", color: "#3A7B9E" },
  { label: "Omega-6", color: "#6A7B3E" },
  { label: "Total Carbs", color: "#9E7B3A" },
  { label: "Fiber", color: "#6B8E6B" },
  { label: "Sugar", color: "#C4723A" },
  { label: "Sodium", color: "#7B7B8E" },
];

// ─── FAQ ───
function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        borderBottom: "1px solid var(--color-cream-dark)",
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          textAlign: "left",
          background: "none",
          border: "none",
          padding: "18px 0",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-bark)" }}>{q}</span>
        <span
          style={{
            fontSize: "1.1rem",
            color: "var(--color-bark-muted)",
            transform: open ? "rotate(45deg)" : "none",
            transition: "transform 0.2s ease",
            flexShrink: 0,
          }}
        >
          +
        </span>
      </button>
      <div
        style={{
          maxHeight: open ? "300px" : "0",
          overflow: "hidden",
          transition: "max-height 0.3s ease",
        }}
      >
        <p style={{ fontSize: "0.85rem", lineHeight: 1.7, color: "var(--color-bark-muted)", paddingBottom: "18px", margin: 0 }}>
          {a}
        </p>
      </div>
    </div>
  );
}

// ─── Main ───
export default function HowItWorksPage() {
  const navigate = useNavigate();

  return (
    <div style={{ background: "var(--color-cream)", minHeight: "100vh" }}>
      <LandingNav />

      {/* Hero */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "64px 24px 40px",
          textAlign: "center",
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
          How It Works
        </div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(2rem, 5vw, 3.2rem)",
            fontWeight: 400,
            color: "var(--color-forest)",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            margin: "0 auto 16px",
            maxWidth: "560px",
          }}
        >
          From plate to insight in{" "}
          <span style={{ fontStyle: "italic", color: "var(--color-amber)" }}>
            under 15 seconds
          </span>
        </h1>
        <p
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.7,
            color: "var(--color-bark-muted)",
            maxWidth: "480px",
            margin: "0 auto",
          }}
        >
          NutriLog combines AI food recognition with human judgment. You describe or photograph your meal, AI does the heavy lifting, you stay in control.
        </p>
      </section>

      {/* Steps */}
      <section style={{ maxWidth: "960px", margin: "0 auto", padding: "0 24px" }}>
        <StepCard
          number="01"
          title="Describe or photograph your food"
          desc="Type what you ate in plain language — 'chicken tikka masala with rice and naan' — or snap a photo of your plate. NutriLog handles both. No barcodes, no food databases to scroll through."
          visual={<MockInput />}
        />
        <StepCard
          number="02"
          title="AI estimates 13 nutrients instantly"
          desc="Claude AI analyzes your input using USDA reference data and culinary knowledge. It returns calories, all macros, and fat subtypes — including MUFA, PUFA, omega-3, and omega-6 — with a confidence score."
          visual={<MockAnalysis />}
          reverse
        />
        <StepCard
          number="03"
          title="Review, edit, and confirm"
          desc="Every AI estimate is editable before you log it. If a value looks off, tap it and correct it. Edited fields are tracked so you can see where your own judgment diverged from the AI."
          visual={
            <div
              style={{
                background: "white",
                border: "1px solid var(--color-cream-dark)",
                borderRadius: "20px",
                padding: "20px",
                width: "100%",
                maxWidth: "280px",
                boxShadow: "0 4px 20px rgba(44, 36, 24, 0.07)",
              }}
            >
              <p style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-bark-muted)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Edit Entry
              </p>
              {[
                { label: "Calories", value: "520", edited: false },
                { label: "Protein (g)", value: "38", edited: false },
                { label: "Omega-3 (g)", value: "3.1", edited: true },
                { label: "Omega-6 (g)", value: "2.4", edited: false },
              ].map((field) => (
                <div key={field.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-bark-muted)" }}>{field.label}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <div
                      style={{
                        background: field.edited ? "var(--color-amber-light)" : "var(--color-cream)",
                        border: `1px solid ${field.edited ? "var(--color-amber)" : "var(--color-cream-dark)"}`,
                        borderRadius: "8px",
                        padding: "4px 10px",
                        fontSize: "0.75rem",
                        color: field.edited ? "#7A5A1A" : "var(--color-bark)",
                        fontWeight: 600,
                        minWidth: "48px",
                        textAlign: "center",
                      }}
                    >
                      {field.value}
                    </div>
                    {field.edited && (
                      <span style={{ fontSize: "0.6rem", color: "var(--color-amber)", fontWeight: 700 }}>EDITED</span>
                    )}
                  </div>
                </div>
              ))}
              <div
                style={{
                  marginTop: "12px",
                  background: "var(--color-forest)",
                  color: "white",
                  borderRadius: "10px",
                  padding: "9px",
                  textAlign: "center",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                Log This Meal ✓
              </div>
            </div>
          }
        />
        <StepCard
          number="04"
          title="Watch your dashboard and trends evolve"
          desc="Your daily dashboard updates the moment you log. Circular progress rings show goal progress. After a few days, the Trends tab shows 7, 30, and 90-day charts — including your omega-6:omega-3 ratio over time."
          visual={<MockDashboard />}
          reverse
        />
      </section>

      {/* What we track */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "64px 24px",
        }}
      >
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
              Every meal, tracked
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
              13 nutrients per entry
            </h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
              gap: "10px",
            }}
          >
            {NUTRIENTS.map((n) => (
              <div
                key={n.label}
                style={{
                  background: "white",
                  border: "1px solid var(--color-cream-dark)",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "3px",
                    background: n.color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: "0.78rem", color: "var(--color-bark)", fontWeight: 500 }}>
                  {n.label}
                </span>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* The AI section */}
      <section style={{ maxWidth: "960px", margin: "0 auto", padding: "0 24px 64px" }}>
        <FadeIn>
          <div
            style={{
              background: "var(--color-forest)",
              borderRadius: "24px",
              padding: "40px",
              color: "white",
            }}
          >
            <p
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "rgba(255,255,255,0.55)",
                marginBottom: "10px",
              }}
            >
              Under the hood
            </p>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(1.4rem, 3vw, 1.9rem)",
                fontWeight: 400,
                letterSpacing: "-0.02em",
                margin: "0 0 16px",
              }}
            >
              Powered by Anthropic Claude
            </h2>
            <p
              style={{
                fontSize: "0.88rem",
                lineHeight: 1.75,
                color: "rgba(255,255,255,0.75)",
                maxWidth: "560px",
                margin: "0 0 24px",
              }}
            >
              Each analysis uses Claude's vision and reasoning capabilities to identify ingredients, estimate portion sizes, and calculate nutritional composition — cross-referenced with USDA reference data for common foods. The confidence score reflects how much Claude had to guess versus how precisely you described the meal.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                gap: "12px",
              }}
            >
              {[
                { icon: "🔍", label: "Ingredient recognition", desc: "Identifies foods from text or photos" },
                { icon: "⚖️", label: "Portion estimation", desc: "Uses visual cues and standard serving sizes" },
                { icon: "📊", label: "USDA cross-reference", desc: "Anchors estimates to real food data" },
                { icon: "✏️", label: "Human correction", desc: "Your edits always override the AI" },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    borderRadius: "14px",
                    padding: "16px",
                  }}
                >
                  <span style={{ fontSize: "1.2rem", display: "block", marginBottom: "6px" }}>{item.icon}</span>
                  <p style={{ fontSize: "0.78rem", fontWeight: 600, margin: "0 0 4px" }}>{item.label}</p>
                  <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.5 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </section>

      {/* FAQ */}
      <section style={{ maxWidth: "960px", margin: "0 auto", padding: "0 24px 64px" }}>
        <FadeIn>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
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
              Common questions
            </h2>
          </div>
          <div style={{ maxWidth: "640px", margin: "0 auto" }}>
            <FAQItem
              q="How accurate are the AI estimates?"
              a="Calorie and macro estimates for common foods are typically within 10–20% of actual values when you describe portions clearly. Fat subtypes like MUFA and PUFA can vary 30–50% — they depend heavily on cooking method and ingredient sourcing. We show confidence scores to help you gauge when to be precise. For clinical accuracy, weigh your food and describe it in grams."
            />
            <FAQItem
              q="Can it recognise food from photos?"
              a="Yes — take a photo of your plate, a restaurant menu item, or even a packaged food label. Claude can identify dishes and estimate portions from images. Photo analysis works best with clear, well-lit photos of the whole plate. Close-ups of sauce or ambiguous dishes may get a 'low confidence' rating."
            />
            <FAQItem
              q="Why does NutriLog track omega-3 and omega-6 separately?"
              a="The ratio of omega-6 to omega-3 in your diet is associated with inflammation levels. Most Western diets run a 15:1 or higher ratio — optimal is roughly 1:1 to 4:1. No other mainstream tracker shows you this ratio over time. That gap is exactly why NutriLog exists."
            />
            <FAQItem
              q="Is there a limit on how much I can analyse?"
              a="The free tier allows 15 AI analyses per day, which covers 3–5 meals. This limit exists because each analysis uses the Claude API, which has a real cost. Power users can provide their own Anthropic API key in Settings to bypass the limit entirely."
            />
            <FAQItem
              q="Where is my data stored?"
              a="All your food logs are stored in a Supabase Postgres database with row-level security — only you can access your data. Food images are stored in Supabase Storage. You can export everything as CSV or JSON at any time, and delete your account permanently from Settings."
            />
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
          <div
            style={{
              background: "white",
              border: "1px solid var(--color-cream-dark)",
              borderRadius: "24px",
              padding: "48px 32px",
            }}
          >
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
              Ready to understand your food?
            </h2>
            <p style={{ fontSize: "0.9rem", color: "var(--color-bark-muted)", margin: "0 0 28px" }}>
              Free to use. No credit card. Export your data anytime.
            </p>
            <button
              onClick={() => navigate("/?login=true")}
              style={{
                background: "var(--color-forest)",
                color: "white",
                border: "none",
                borderRadius: "14px",
                padding: "14px 40px",
                fontSize: "0.9rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Start Tracking Free →
            </button>
          </div>
        </FadeIn>
      </section>

      <LandingFooter />
    </div>
  );
}
