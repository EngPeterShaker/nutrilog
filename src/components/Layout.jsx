export default function Layout({ selectedDate, onDateChange, activeView, onViewChange, onSignOut, children }) {
  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "input", label: "+ Log Food" },
    { id: "trends", label: "Trends" },
    { id: "settings", label: "⚙" },
  ];

  // When in review/analyzing, highlight the input tab
  const isInputFlow = activeView === "input" || activeView === "review" || activeView === "analyzing";

  return (
    <div className="min-h-screen max-w-xl mx-auto" style={{ background: "var(--color-cream)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5">
        <div>
          <div className="flex items-center gap-2">
            <img src="/icons/icon-192.png" alt="NutriLog" style={{ width: "32px", height: "32px", borderRadius: "8px" }} />
            <div>
              <h1
                className="text-xl tracking-tight"
                style={{ fontFamily: "var(--font-serif)", color: "var(--color-forest)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1 }}
              >
                NutriLog
              </h1>
              <p className="text-xs" style={{ color: "var(--color-bark-muted)" }}>
                AI nutrition tracking
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg cursor-pointer"
            style={{
              fontFamily: "var(--font-sans)",
              border: "1px solid var(--color-cream-dark)",
              background: "white",
              color: "var(--color-bark)",
            }}
          />
          <button
            onClick={onSignOut}
            className="text-xs py-1.5 px-2.5 rounded-lg"
            style={{
              border: "1px solid var(--color-cream-dark)",
              background: "white",
              color: "var(--color-bark-muted)",
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-5 pt-4">
        {tabs.map((tab) => {
          const isActive = tab.id === activeView || (tab.id === "input" && isInputFlow);
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (activeView === "review" || activeView === "analyzing") return;
                onViewChange(tab.id);
              }}
              className="text-xs py-2 px-4 rounded-full transition-all"
              style={{
                fontFamily: "var(--font-sans)",
                fontWeight: isActive ? 600 : 400,
                background: isActive ? "var(--color-forest)" : "transparent",
                color: isActive ? "#fff" : "var(--color-bark-muted)",
                border: "none",
                cursor: activeView === "review" || activeView === "analyzing" ? "default" : "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-5">{children}</div>
    </div>
  );
}
