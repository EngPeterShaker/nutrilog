import { useState } from "react";

export default function ExportPanel({ entries }) {
  const [copied, setCopied] = useState(null);

  const toCSV = () => {
    const headers = [
      "Name","Date","Time","Portion (g)","Calories","Protein (g)","Total Fat (g)",
      "Saturated Fat (g)","MUFA (g)","PUFA (g)","Trans Fat (g)","Omega-3 (g)",
      "Omega-6 (g)","Total Carbs (g)","Fiber (g)","Sugar (g)","Sodium (mg)",
      "Confidence","Notes",
    ];
    const rows = entries.map((e) =>
      [
        e.food_name, e.date, new Date(e.logged_at).toLocaleTimeString(),
        e.portion_g, e.calories, e.protein_g, e.total_fat_g, e.saturated_fat_g,
        e.mufa_g, e.pufa_g, e.trans_fat_g, e.omega3_g, e.omega6_g,
        e.total_carbs_g, e.fiber_g, e.sugar_g, e.sodium_mg, e.confidence,
        `"${(e.ai_notes || "").replace(/"/g, '""')}"`,
      ].join(",")
    );
    return [headers.join(","), ...rows].join("\n");
  };

  const toJSON = () => {
    const rows = entries.map((e) => ({
      Name: e.food_name,
      Date: e.date,
      Time: new Date(e.logged_at).toLocaleTimeString(),
      "Portion (g)": e.portion_g,
      Calories: e.calories,
      "Protein (g)": e.protein_g,
      "Total Fat (g)": e.total_fat_g,
      "Saturated Fat (g)": e.saturated_fat_g,
      "MUFA (g)": e.mufa_g,
      "PUFA (g)": e.pufa_g,
      "Trans Fat (g)": e.trans_fat_g,
      "Omega-3 (g)": e.omega3_g,
      "Omega-6 (g)": e.omega6_g,
      "Total Carbs (g)": e.total_carbs_g,
      "Fiber (g)": e.fiber_g,
      "Sugar (g)": e.sugar_g,
      "Sodium (mg)": e.sodium_mg,
      Confidence: e.confidence,
      Notes: e.ai_notes,
    }));
    return JSON.stringify(rows, null, 2);
  };

  const copy = async (type) => {
    const text = type === "csv" ? toCSV() : toJSON();
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div
      className="rounded-2xl p-4 mb-4 animate-slide-up"
      style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
    >
      <p className="text-xs font-semibold mb-2">Export for Notion</p>
      <p className="text-xs mb-3" style={{ color: "var(--color-bark-muted)", lineHeight: 1.5 }}>
        Copy as CSV → paste into Notion table, or use JSON with Make.com/Zapier webhook for automation.
      </p>
      <div className="flex gap-2">
        {["csv", "json"].map((type) => (
          <button
            key={type}
            onClick={() => copy(type)}
            className="flex-1 text-xs font-semibold py-2 px-3 rounded-lg"
            style={{
              fontFamily: "var(--font-sans)",
              border: "1px solid var(--color-cream-dark)",
              background: "white",
              color: "var(--color-bark)",
              cursor: "pointer",
            }}
          >
            {copied === type ? "✓ Copied!" : `Copy ${type.toUpperCase()}`}
          </button>
        ))}
      </div>
    </div>
  );
}
