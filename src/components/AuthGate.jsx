import { useState, useEffect, useRef } from "react";

// ─── Animated counter for stats ───
function AnimatedNumber({ target, suffix = "" }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const duration = 1200;
          const startTime = performance.now();
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{value}{suffix}</span>;
}

// ─── Feature card ───
function Feature({ icon, title, desc, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="rounded-2xl p-5"
      style={{
        background: "white",
        border: "1px solid var(--color-cream-dark)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `all 0.5s ease-out ${delay}ms`,
      }}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-sm font-semibold mb-1.5" style={{ color: "var(--color-bark)" }}>{title}</h3>
      <p className="text-xs leading-relaxed" style={{ color: "var(--color-bark-muted)" }}>{desc}</p>
    </div>
  );
}

// ─── Macro pill preview ───
function MacroPill({ label, value, unit, color }) {
  return (
    <div className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-xs font-semibold"
      style={{ background: `color-mix(in srgb, ${color} 12%, white)`, color }}>
      <div className="w-1.5 h-1.5 rounded-sm" style={{ background: color }} />
      {label} {value}{unit}
    </div>
  );
}

export default function AuthGate({ onGoogle, onEmail }) {
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleEmail = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await onEmail(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--color-cream)", color: "var(--color-bark)" }}>

      {/* ═══ NAV ═══ */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-xl">🥗</span>
          <span className="text-lg" style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)" }}>
            NutriLog
          </span>
        </div>
        <button
          onClick={() => setShowLogin(true)}
          className="text-xs font-semibold py-2 px-4 rounded-full text-white transition-all hover:opacity-90"
          style={{ background: "var(--color-forest)", border: "none", cursor: "pointer" }}
        >
          Get Started
        </button>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="max-w-4xl mx-auto px-6 pt-12 pb-16 text-center"
        style={{ animation: "slide-up 0.6s ease-out" }}>
        {/* Badge */}
        <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full text-xs font-medium mb-6"
          style={{ background: "var(--color-forest-light)", color: "var(--color-forest)" }}>
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--color-forest)", animation: "pulse-dot 2s ease-in-out infinite" }} />
          AI-Powered Nutrition Analysis
        </div>

        <h1 className="text-4xl sm:text-5xl leading-tight tracking-tight mb-5"
          style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-forest)", letterSpacing: "-0.03em", maxWidth: 600, margin: "0 auto 20px" }}>
          Know what's in your food.
          <br />
          <span style={{ fontStyle: "italic", color: "var(--color-amber)" }}>Down to the fatty acid.</span>
        </h1>

        <p className="text-sm sm:text-base leading-relaxed max-w-md mx-auto mb-8"
          style={{ color: "var(--color-bark-muted)" }}>
          Snap a photo or describe your meal. AI estimates every macro — including PUFA, MUFA, omega-3, omega-6 — in seconds. Edit, log, track trends.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
          <button onClick={() => setShowLogin(true)}
            className="py-3.5 px-8 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: "var(--color-forest)", border: "none", cursor: "pointer" }}>
            Start Tracking Free
          </button>
          <a href="#features"
            className="py-3.5 px-8 rounded-xl text-sm font-medium transition-all no-underline"
            style={{ background: "white", border: "1px solid var(--color-cream-dark)", color: "var(--color-bark)", cursor: "pointer" }}>
            See How It Works
          </a>
        </div>

        {/* Preview card */}
        <div className="max-w-sm mx-auto rounded-2xl p-4 text-left"
          style={{
            background: "white", border: "1px solid var(--color-cream-dark)",
            boxShadow: "0 4px 24px rgba(44, 36, 24, 0.06)",
            animation: "slide-up 0.6s ease-out 0.2s both",
          }}>
          <div className="flex items-start gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-2xl"
              style={{ background: "var(--color-forest-light)" }}>🍣</div>
            <div>
              <p className="text-sm font-semibold">Salmon Bowl with Avocado</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--color-bark-muted)" }}>~420g · High Confidence</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <MacroPill label="Cal" value="580" unit="" color="#D4943A" />
            <MacroPill label="Protein" value="38" unit="g" color="#5B8C5A" />
            <MacroPill label="MUFA" value="12.4" unit="g" color="#8B9E3A" />
            <MacroPill label="ω-3" value="3.2" unit="g" color="#3A7B9E" />
            <MacroPill label="PUFA" value="8.1" unit="g" color="#4A8B8C" />
            <MacroPill label="Fiber" value="9" unit="g" color="#6B8E6B" />
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="max-w-4xl mx-auto px-6 py-10">
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { n: 13, suffix: "", label: "Nutrients tracked per meal" },
            { n: 15, suffix: "s", label: "Average time to log" },
            { n: 100, suffix: "%", label: "Your data, exportable" },
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)" }}>
                <AnimatedNumber target={stat.n} suffix={stat.suffix} />
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--color-bark-muted)" }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--color-amber)" }}>
            Features
          </p>
          <h2 className="text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-forest)" }}>
            Beyond basic calorie counting
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Feature delay={0} icon="📸" title="Photo or Text Input"
            desc="Snap a picture of your plate or type a description. The AI handles both — even handwritten food diaries." />
          <Feature delay={100} icon="🧬" title="Deep Fat Analysis"
            desc="Saturated, MUFA, PUFA, trans fats, omega-3 and omega-6 — broken down for every meal using USDA reference data." />
          <Feature delay={200} icon="✏️" title="Human-in-the-Loop"
            desc="Every AI estimate is editable before logging. Confidence badges tell you when to trust the numbers and when to double-check." />
          <Feature delay={300} icon="📊" title="Trends & Omega Ratio"
            desc="Track your ω6:ω3 ratio over 7, 30, or 90 days. Color-coded alerts when you drift from the optimal 1:1–4:1 range." />
          <Feature delay={400} icon="🎯" title="Daily Goals with Progress Rings"
            desc="Set calorie, protein, fat, and carb targets. Circular progress indicators on your dashboard show where you stand." />
          <Feature delay={500} icon="🔗" title="Optional Notion Sync"
            desc="Connect your Notion workspace and sync food entries to a database — perfect for power users who want data in their second brain." />
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--color-amber)" }}>
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-forest)" }}>
            Three taps. Done.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { step: "01", title: "Describe or Photograph", desc: "Type what you ate or drop a photo. Works with anything — home-cooked, restaurant, packaged." },
            { step: "02", title: "Review & Edit", desc: "AI returns 13 nutrients with a confidence score. Tap any number to correct it before logging." },
            { step: "03", title: "Track & Learn", desc: "Your dashboard updates instantly. Watch trends over weeks. Export anytime as CSV or JSON." },
          ].map((item, i) => (
            <div key={i} className="text-center sm:text-left">
              <p className="text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-cream-dark)" }}>
                {item.step}
              </p>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--color-bark)" }}>{item.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--color-bark-muted)" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ HONESTY SECTION ═══ */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="rounded-2xl p-6 sm:p-8"
          style={{ background: "var(--color-amber-light)", border: "1px solid var(--color-amber)" }}>
          <h3 className="text-lg mb-3" style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "#7A5A1A" }}>
            An honest note about accuracy
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: "#7A5A1A" }}>
            AI-estimated macros from photos are educated guesses, not lab results. Fat subtypes like PUFA and MUFA can vary 30–50% depending on portion size, cooking method, and ingredient sourcing. NutriLog uses USDA reference data and shows you a confidence score so you know when to trust the numbers. For clinical precision, weigh your food and describe it with gram amounts. This tool helps you see patterns and make better choices — it's not a substitute for a registered dietitian.
          </p>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl sm:text-3xl mb-4" style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-forest)" }}>
          Start understanding your food today
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--color-bark-muted)" }}>
          Free to use. No credit card required.
        </p>
        <button onClick={() => setShowLogin(true)}
          className="py-3.5 px-10 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ background: "var(--color-forest)", border: "none", cursor: "pointer" }}>
          Get Started
        </button>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="max-w-4xl mx-auto px-6 py-8 text-center"
        style={{ borderTop: "1px solid var(--color-cream-dark)" }}>
        <p className="text-xs" style={{ color: "var(--color-bark-muted)" }}>
          NutriLog · AI-estimated values only, not medical advice · 
          <a href="/privacy" className="underline ml-1" style={{ color: "var(--color-bark-muted)" }}>Privacy</a>
          {" · "}
          <a href="/terms" className="underline" style={{ color: "var(--color-bark-muted)" }}>Terms</a>
        </p>
      </footer>

      {/* ═══ LOGIN MODAL ═══ */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: "rgba(44, 36, 24, 0.5)", animation: "fade-in 0.2s ease-out" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowLogin(false); }}>
          <style>{`@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }`}</style>
          <div className="w-full max-w-sm rounded-2xl p-6"
            style={{
              background: "white",
              border: "1px solid var(--color-cream-dark)",
              boxShadow: "0 8px 40px rgba(0,0,0,0.12)",
              animation: "slide-up 0.3s ease-out",
            }}>
            {/* Close */}
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg" style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)" }}>
                Welcome to NutriLog
              </h2>
              <button onClick={() => setShowLogin(false)}
                className="text-lg p-1" style={{ background: "none", border: "none", color: "var(--color-bark-muted)", cursor: "pointer" }}>
                ×
              </button>
            </div>

            {sent ? (
              <div className="text-center py-4">
                <div className="text-3xl mb-3">✉️</div>
                <p className="text-sm font-semibold" style={{ color: "var(--color-bark)" }}>Check your email</p>
                <p className="text-xs mt-1" style={{ color: "var(--color-bark-muted)" }}>
                  We sent a magic link to <strong>{email}</strong>
                </p>
                <button onClick={() => setSent(false)}
                  className="mt-4 text-xs font-semibold"
                  style={{ color: "var(--color-forest)", background: "none", border: "none", cursor: "pointer" }}>
                  Use a different email
                </button>
              </div>
            ) : (
              <>
                {/* Google */}
                <button onClick={onGoogle}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-medium text-sm transition-all hover:shadow-md"
                  style={{ background: "white", border: "1px solid var(--color-cream-dark)", color: "var(--color-bark)", cursor: "pointer" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>

                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px" style={{ background: "var(--color-cream-dark)" }} />
                  <span className="text-xs" style={{ color: "var(--color-bark-muted)" }}>or</span>
                  <div className="flex-1 h-px" style={{ background: "var(--color-cream-dark)" }} />
                </div>

                {/* Magic Link */}
                <form onSubmit={handleEmail}>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com" required
                    className="w-full py-3 px-4 rounded-xl text-sm"
                    style={{ border: "1px solid var(--color-cream-dark)", background: "var(--color-cream)", color: "var(--color-bark)", fontFamily: "var(--font-sans)" }} />
                  <button type="submit" disabled={loading}
                    className="w-full mt-3 py-3 px-4 rounded-xl font-semibold text-sm text-white transition-all"
                    style={{ background: loading ? "var(--color-bark-muted)" : "var(--color-forest)", border: "none", cursor: loading ? "wait" : "pointer" }}>
                    {loading ? "Sending..." : "Send Magic Link"}
                  </button>
                </form>

                {error && (
                  <p className="mt-3 text-xs text-center" style={{ color: "var(--color-danger)" }}>{error}</p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
