import { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { useDailyTotals } from "../hooks/useDailyTotals";
import { TrendsSkeleton } from "./Skeletons";

const RANGES = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

const METRICS = [
  { key: "total_calories", label: "Calories", color: "#D4943A", yAxisId: "cal" },
  { key: "total_protein_g", label: "Protein", color: "#5B8C5A", yAxisId: "g" },
  { key: "total_fat_g", label: "Fat", color: "#C47A3A", yAxisId: "g" },
  { key: "total_carbs_g", label: "Carbs", color: "#9E7B3A", yAxisId: "g" },
  { key: "total_fiber_g", label: "Fiber", color: "#6B8E6B", yAxisId: "g" },
  { key: "omega_ratio", label: "ω6:ω3", color: "#3A7B9E", yAxisId: "ratio" },
];

export default function TrendsChart({ userId }) {
  const [range, setRange] = useState(30);
  const [activeMetrics, setActiveMetrics] = useState(new Set(["total_calories", "total_protein_g"]));

  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - range);
    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  }, [range]);

  const { totals, loading } = useDailyTotals(userId, startDate, endDate);

  const chartData = useMemo(() => {
    const dateMap = {};
    totals.forEach((t) => {
      const o3 = t.total_omega3_g || 0;
      const o6 = t.total_omega6_g || 0;
      dateMap[t.date] = {
        ...t,
        omega_ratio: o3 > 0 ? Math.round((o6 / o3) * 10) / 10 : null,
      };
    });

    const data = [];
    const d = new Date(startDate);
    const end = new Date(endDate);
    while (d <= end) {
      const ds = d.toISOString().split("T")[0];
      const existing = dateMap[ds];
      data.push({
        date: ds,
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        total_calories: existing?.total_calories || 0,
        total_protein_g: existing?.total_protein_g || 0,
        total_fat_g: existing?.total_fat_g || 0,
        total_carbs_g: existing?.total_carbs_g || 0,
        total_fiber_g: existing?.total_fiber_g || 0,
        omega_ratio: existing?.omega_ratio || null,
        entry_count: existing?.entry_count || 0,
      });
      d.setDate(d.getDate() + 1);
    }
    return data;
  }, [totals, startDate, endDate]);

  const toggleMetric = (key) => {
    setActiveMetrics((prev) => {
      const next = new Set(prev);
      if (next.has(key)) { if (next.size > 1) next.delete(key); }
      else next.add(key);
      return next;
    });
  };

  const hasCalAxis = activeMetrics.has("total_calories");
  const hasGramAxis = Array.from(activeMetrics).some((k) => METRICS.find((m) => m.key === k)?.yAxisId === "g");
  const hasRatioAxis = activeMetrics.has("omega_ratio");

  if (loading) return <TrendsSkeleton />;

  return (
    <div className="animate-slide-up">
      <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}>
        Nutrition Trends
      </p>

      {/* Range selector */}
      <div className="flex gap-1 mb-4">
        {RANGES.map((r) => (
          <button key={r.days} onClick={() => setRange(r.days)}
            className="text-xs py-1.5 px-3 rounded-lg transition-all"
            style={{
              fontFamily: "var(--font-sans)", fontWeight: range === r.days ? 600 : 400,
              background: range === r.days ? "var(--color-forest)" : "white",
              color: range === r.days ? "#fff" : "var(--color-bark-muted)",
              border: range === r.days ? "none" : "1px solid var(--color-cream-dark)",
              cursor: "pointer",
            }}>
            {r.label}
          </button>
        ))}
      </div>

      {/* Metric toggles */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {METRICS.map((m) => (
          <button key={m.key} onClick={() => toggleMetric(m.key)}
            className="text-xs font-medium py-1 px-2.5 rounded-md transition-all"
            style={{
              background: activeMetrics.has(m.key) ? `color-mix(in srgb, ${m.color} 15%, transparent)` : "white",
              color: activeMetrics.has(m.key) ? m.color : "var(--color-bark-muted)",
              border: `1px solid ${activeMetrics.has(m.key) ? m.color : "var(--color-cream-dark)"}`,
              cursor: "pointer",
            }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-2xl p-4" style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}>
        {chartData.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm" style={{ color: "var(--color-bark-muted)" }}>No data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9E1" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8A7E6B" }}
                interval={range <= 7 ? 0 : range <= 30 ? 4 : 13} tickLine={false} />

              {hasCalAxis && (
                <YAxis yAxisId="cal" tick={{ fontSize: 10, fill: "#8A7E6B" }} tickLine={false} axisLine={false} width={40} />
              )}
              {hasGramAxis && (
                <YAxis yAxisId="g" orientation={hasCalAxis ? "right" : "left"}
                  tick={{ fontSize: 10, fill: "#8A7E6B" }} tickLine={false} axisLine={false} width={35} />
              )}
              {hasRatioAxis && (
                <YAxis yAxisId="ratio" orientation="right"
                  tick={{ fontSize: 10, fill: "#8A7E6B" }} tickLine={false} axisLine={false} width={30}
                  domain={[0, "auto"]} />
              )}

              <Tooltip
                contentStyle={{
                  background: "white", border: "1px solid #EDE9E1", borderRadius: 10,
                  fontSize: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
                formatter={(value, name) => {
                  if (name === "ω6:ω3") return value != null ? [`${value}:1`, name] : ["–", name];
                  if (name === "Calories") return [Math.round(value), name];
                  return [typeof value === "number" ? value.toFixed(1) : value, name];
                }}
              />

              {METRICS.filter((m) => activeMetrics.has(m.key)).map((m) => (
                <Line key={m.key} yAxisId={m.yAxisId} type="monotone" dataKey={m.key}
                  name={m.label} stroke={m.color} strokeWidth={2}
                  dot={range <= 14} activeDot={{ r: 4 }}
                  connectNulls={m.key === "omega_ratio"} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Period Stats */}
      {totals.length > 0 && (
        <div className="rounded-2xl p-4 mt-3" style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}>
            Period Averages ({totals.length} days with data)
          </p>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-3">
            {METRICS.filter((m) => m.key !== "omega_ratio").map((m) => {
              const avg = totals.reduce((sum, t) => sum + (t[m.key] || 0), 0) / totals.length;
              return (
                <div key={m.key} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-sm" style={{ background: m.color }} />
                  <span className="text-xs" style={{ color: "var(--color-bark-muted)" }}>
                    {m.label}:{" "}
                    <strong style={{ color: "var(--color-bark)" }}>
                      {m.key === "total_calories" ? Math.round(avg) : avg.toFixed(1)}
                      {m.key === "total_calories" ? " kcal" : "g"}/day
                    </strong>
                  </span>
                </div>
              );
            })}
            {/* Avg omega ratio */}
            {(() => {
              const withOmega = totals.filter((t) => (t.total_omega3_g || 0) > 0);
              if (withOmega.length === 0) return null;
              const avgRatio = withOmega.reduce((sum, t) => sum + (t.total_omega6_g || 0) / (t.total_omega3_g || 1), 0) / withOmega.length;
              return (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-sm" style={{ background: "#3A7B9E" }} />
                  <span className="text-xs" style={{ color: "var(--color-bark-muted)" }}>
                    Avg ω6:ω3:{" "}
                    <strong style={{
                      color: avgRatio <= 4 ? "var(--color-forest)" : avgRatio <= 10 ? "var(--color-amber)" : "var(--color-danger)"
                    }}>
                      {avgRatio.toFixed(1)}:1
                    </strong>
                  </span>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Guidance note */}
      <p className="text-[10px] mt-3 text-center" style={{ color: "var(--color-bark-muted)", lineHeight: 1.5 }}>
        Ideal ω6:ω3 ratio is 1:1 to 4:1. Values shown are AI estimates — treat as directional.
      </p>
    </div>
  );
}
