import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

export function useDailyTotals(userId, startDate, endDate) {
  const [totals, setTotals] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTotals = useCallback(async () => {
    if (!userId || !startDate || !endDate) return;
    setLoading(true);

    // Try v2 function (uses daily_summaries table - fast)
    const { data, error } = await supabase.rpc("get_daily_totals_v2", {
      p_user_id: userId,
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (!error && data) {
      setTotals(data);
      setLoading(false);
      return;
    }

    // Fallback to v1 function
    const { data: v1Data, error: v1Err } = await supabase.rpc("get_daily_totals", {
      p_user_id: userId,
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (!v1Err && v1Data) {
      setTotals(v1Data);
      setLoading(false);
      return;
    }

    // Final fallback: direct query
    const { data: raw } = await supabase
      .from("food_entries")
      .select("date, calories, protein_g, total_fat_g, saturated_fat_g, mufa_g, pufa_g, omega3_g, omega6_g, total_carbs_g, fiber_g, sugar_g, sodium_mg")
      .eq("user_id", userId)
      .gte("date", startDate)
      .lte("date", endDate);

    if (raw) {
      const grouped = {};
      raw.forEach((r) => {
        if (!grouped[r.date]) {
          grouped[r.date] = {
            date: r.date,
            total_calories: 0, total_protein_g: 0, total_fat_g: 0,
            total_saturated_fat_g: 0, total_mufa_g: 0, total_pufa_g: 0,
            total_omega3_g: 0, total_omega6_g: 0,
            total_carbs_g: 0, total_fiber_g: 0, total_sugar_g: 0,
            total_sodium_mg: 0, entry_count: 0,
          };
        }
        const g = grouped[r.date];
        g.total_calories += r.calories || 0;
        g.total_protein_g += r.protein_g || 0;
        g.total_fat_g += r.total_fat_g || 0;
        g.total_saturated_fat_g += r.saturated_fat_g || 0;
        g.total_mufa_g += r.mufa_g || 0;
        g.total_pufa_g += r.pufa_g || 0;
        g.total_omega3_g += r.omega3_g || 0;
        g.total_omega6_g += r.omega6_g || 0;
        g.total_carbs_g += r.total_carbs_g || 0;
        g.total_fiber_g += r.fiber_g || 0;
        g.total_sugar_g += r.sugar_g || 0;
        g.total_sodium_mg += r.sodium_mg || 0;
        g.entry_count += 1;
      });
      setTotals(Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date)));
    }

    setLoading(false);
  }, [userId, startDate, endDate]);

  useEffect(() => {
    fetchTotals();
  }, [fetchTotals]);

  return { totals, loading, refetch: fetchTotals };
}
