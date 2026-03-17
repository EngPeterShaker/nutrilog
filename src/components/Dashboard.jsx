import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { syncToNotion } from "../lib/api";
import FoodEntryCard from "./FoodEntryCard";
import ExportPanel from "./ExportPanel";
import { GoalCard } from "./GoalProgress";
import { DashboardSkeleton } from "./Skeletons";
import { useToast } from "./Toast";
import { FAT_SEGMENTS, FAT_LEGEND, computeTotals } from "../lib/utils";

export default function Dashboard({ user, entries, loading, onDelete, onClearDay, onNavigateToInput }) {
  const toast = useToast();
  const [showExport, setShowExport] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [goals, setGoals] = useState({ calories: 2000, protein: 150, fat: 70, carbs: 250, notionEnabled: false });
  const totals = computeTotals(entries);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("profiles")
      .select("daily_calorie_goal, daily_protein_goal_g, daily_fat_goal_g, daily_carb_goal_g, notion_sync_enabled")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setGoals({
            calories: data.daily_calorie_goal || 2000,
            protein: data.daily_protein_goal_g || 150,
            fat: data.daily_fat_goal_g || 70,
            carbs: data.daily_carb_goal_g || 250,
            notionEnabled: data.notion_sync_enabled || false,
          });
        }
      });
  }, [user?.id]);

  const omega3 = totals.omega3_g || 0;
  const omega6 = totals.omega6_g || 0;
  const omegaRatio = omega3 > 0 ? (omega6 / omega3).toFixed(1) : null;

  const unsyncedCount = entries.filter((e) => !e.notion_synced).length;
  const handleNotionSync = async () => {
    const ids = entries.filter((e) => !e.notion_synced).map((e) => e.id);
    if (ids.length === 0) { toast?.info("All entries already synced."); return; }
    setSyncing(true);
    try {
      const result = await syncToNotion(ids);
      toast?.success(`Synced ${result.synced} entries to Notion.`);
    } catch (err) {
      toast?.error(err.message || "Notion sync failed.");
    } finally { setSyncing(false); }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div>
      {/* Goal Progress Cards */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        {[
          { label: "Calories", key: "calories", goal: goals.calories, unit: "kcal", color: "var(--color-cal)", round: true },
          { label: "Protein", key: "protein_g", goal: goals.protein, unit: "g", color: "var(--color-protein)" },
          { label: "Fat", key: "total_fat_g", goal: goals.fat, unit: "g", color: "var(--color-fat)" },
          { label: "Carbs", key: "total_carbs_g", goal: goals.carbs, unit: "g", color: "var(--color-carbs)" },
        ].map((card, i) => (
          <div key={card.key} style={{ animation: "slide-up 0.3s ease-out both", animationDelay: `${i * 0.05}s` }}>
            <GoalCard label={card.label} value={totals[card.key] || 0} goal={card.goal} unit={card.unit} color={card.color} round={card.round} />
          </div>
        ))}
      </div>

      {/* Fat Breakdown + Omega Ratio */}
      {totals.total_fat_g > 0 && (
        <div className="rounded-2xl p-4 mb-5" style={{ background: "white", border: "1px solid var(--color-cream-dark)", animation: "slide-up 0.3s ease-out both", animationDelay: "0.15s" }}>
          <div className="flex justify-between items-center mb-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}>Fat Breakdown</p>
            {omegaRatio && (
              <div className="flex items-center gap-1.5 text-xs font-semibold py-1 px-2.5 rounded-full" style={{
                background: parseFloat(omegaRatio) <= 4 ? "var(--color-forest-light)" : parseFloat(omegaRatio) <= 10 ? "var(--color-amber-light)" : "var(--color-danger-light)",
                color: parseFloat(omegaRatio) <= 4 ? "var(--color-forest)" : parseFloat(omegaRatio) <= 10 ? "#7A5A1A" : "var(--color-danger)",
              }}>
                ω6:ω3 {omegaRatio}:1
              </div>
            )}
          </div>

          <div className="flex rounded-lg overflow-hidden h-6" style={{ background: "#f0ece4" }}>
            {FAT_SEGMENTS.map((seg) => {
              const pct = totals.total_fat_g > 0 ? ((totals[seg.key] || 0) / totals.total_fat_g) * 100 : 0;
              if (pct < 1) return null;
              return (
                <div key={seg.key} title={`${seg.label}: ${(totals[seg.key] || 0).toFixed(1)}g (${Math.round(pct)}%)`}
                  className="flex items-center justify-center" style={{ width: `${pct}%`, background: seg.color, transition: "width 400ms" }}>
                  {pct > 12 && <span className="text-[10px] text-white font-semibold">{seg.label}</span>}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 mt-2 flex-wrap">
            {FAT_LEGEND.map((item) => (
              <div key={item.key} className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-sm" style={{ background: item.color }} />
                <span className="text-xs" style={{ color: "var(--color-bark-muted)" }}>
                  {item.label}: <strong style={{ color: "var(--color-bark)" }}>{(totals[item.key] || 0).toFixed(1)}g</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Header */}
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}>
          Today's Log ({entries.length} {entries.length === 1 ? "entry" : "entries"})
        </p>
        <div className="flex gap-2">
          {goals.notionEnabled && unsyncedCount > 0 && (
            <button onClick={handleNotionSync} disabled={syncing} className="text-xs font-semibold py-1 px-2.5 rounded-md"
              style={{ border: "1px solid var(--color-cream-dark)", background: "white", color: syncing ? "var(--color-bark-muted)" : "var(--color-bark)", cursor: syncing ? "wait" : "pointer" }}>
              {syncing ? "Syncing..." : `Sync (${unsyncedCount})`}
            </button>
          )}
          {entries.length > 0 && (
            <button onClick={() => setShowExport(!showExport)} className="text-xs font-semibold py-1 px-2.5 rounded-md"
              style={{ border: "1px solid var(--color-cream-dark)", background: "white", color: "var(--color-bark-muted)", cursor: "pointer" }}>
              {showExport ? "Hide" : "Export"}
            </button>
          )}
        </div>
      </div>

      {showExport && <ExportPanel entries={entries} />}

      {entries.length === 0 ? (
        <div className="text-center py-10 rounded-2xl" style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}>
          <p className="text-3xl mb-2">🍽️</p>
          <p className="text-sm" style={{ color: "var(--color-bark-muted)" }}>No meals logged for this date</p>
          <button onClick={onNavigateToInput} className="mt-3 text-xs font-semibold py-2.5 px-5 rounded-xl text-white"
            style={{ background: "var(--color-forest)", border: "none", cursor: "pointer" }}>
            Log your first meal
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {entries.map((entry, idx) => (
            <div key={entry.id} style={{ animation: "slide-up 0.3s ease-out both", animationDelay: `${Math.min(idx, 4) * 0.04}s` }}>
              <FoodEntryCard entry={entry} onDelete={onDelete} />
            </div>
          ))}
        </div>
      )}

      {entries.length > 0 && (
        <div className="text-center mt-5">
          <button onClick={onClearDay} className="text-xs p-2"
            style={{ fontFamily: "var(--font-sans)", color: "var(--color-danger)", background: "none", border: "none", cursor: "pointer" }}>
            Clear all entries for this date
          </button>
        </div>
      )}
    </div>
  );
}
