import { createClient } from "@supabase/supabase-js";
import { authenticateRequest } from "../_lib/auth.js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function buildNotionProperties(entry) {
  return {
    "Food Name": { title: [{ text: { content: (entry.food_name || "Unknown").slice(0, 200) } }] },
    Date: { date: { start: entry.date } },
    Time: {
      rich_text: [
        {
          text: {
            content: new Date(entry.logged_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        },
      ],
    },
    "Portion (g)": { number: entry.portion_g || 0 },
    Calories: { number: entry.calories || 0 },
    "Protein (g)": { number: entry.protein_g || 0 },
    "Total Fat (g)": { number: entry.total_fat_g || 0 },
    "Saturated Fat (g)": { number: entry.saturated_fat_g || 0 },
    "MUFA (g)": { number: entry.mufa_g || 0 },
    "PUFA (g)": { number: entry.pufa_g || 0 },
    "Trans Fat (g)": { number: entry.trans_fat_g || 0 },
    "Omega-3 (g)": { number: entry.omega3_g || 0 },
    "Omega-6 (g)": { number: entry.omega6_g || 0 },
    "Total Carbs (g)": { number: entry.total_carbs_g || 0 },
    "Fiber (g)": { number: entry.fiber_g || 0 },
    "Sugar (g)": { number: entry.sugar_g || 0 },
    "Sodium (mg)": { number: entry.sodium_mg || 0 },
    Confidence: {
      select: entry.confidence
        ? { name: entry.confidence.charAt(0).toUpperCase() + entry.confidence.slice(1) }
        : null,
    },
    "AI Notes": {
      rich_text: entry.ai_notes
        ? [{ text: { content: entry.ai_notes.slice(0, 2000) } }]
        : [],
    },
  };
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // ─── Auth ───
  const { user, error: authErr } = await authenticateRequest(req.headers.authorization);
  if (authErr) return res.status(401).json({ error: authErr });

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  // ─── Get Notion credentials ───
  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("notion_access_token, notion_database_id, notion_sync_enabled")
    .eq("id", user.id)
    .single();

  if (profileErr || !profile?.notion_access_token) {
    return res.status(400).json({ error: "Notion not connected. Connect in Settings." });
  }

  if (!profile.notion_database_id) {
    return res.status(400).json({
      error: "No Notion database found. Reconnect Notion and ensure you grant access to at least one page.",
    });
  }

  if (!profile.notion_sync_enabled) {
    return res.status(400).json({ error: "Notion sync is disabled in your settings." });
  }

  // ─── Verify the token still works ───
  const verifyRes = await fetch("https://api.notion.com/v1/users/me", {
    headers: {
      Authorization: `Bearer ${profile.notion_access_token}`,
      "Notion-Version": "2022-06-28",
    },
  });

  if (!verifyRes.ok) {
    // Token revoked or expired
    await supabase
      .from("profiles")
      .update({
        notion_sync_enabled: false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    return res.status(401).json({
      error: "Notion access was revoked. Please reconnect in Settings.",
      code: "NOTION_TOKEN_REVOKED",
    });
  }

  // ─── Get entries to sync ───
  const { entry_ids } = req.body;

  let query = supabase
    .from("food_entries")
    .select("*")
    .eq("user_id", user.id)
    .eq("notion_synced", false)
    .order("logged_at", { ascending: true });

  if (entry_ids?.length > 0) {
    query = query.in("id", entry_ids);
  }

  const { data: entries, error: entriesErr } = await query.limit(50);

  if (entriesErr) {
    console.error("Failed to fetch entries for sync:", entriesErr);
    return res.status(500).json({ error: "Failed to load entries." });
  }

  if (!entries?.length) {
    return res.status(200).json({ synced: 0, total: 0, message: "Nothing to sync." });
  }

  // ─── Push to Notion ───
  let synced = 0;
  const errors = [];

  for (const entry of entries) {
    try {
      const notionRes = await fetch("https://api.notion.com/v1/pages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${profile.notion_access_token}`,
          "Notion-Version": "2022-06-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parent: { database_id: profile.notion_database_id },
          properties: buildNotionProperties(entry),
        }),
      });

      if (notionRes.ok) {
        const notionPage = await notionRes.json();
        await supabase
          .from("food_entries")
          .update({
            notion_synced: true,
            updated_at: new Date().toISOString(),
          })
          .eq("id", entry.id);
        synced++;
      } else {
        const status = notionRes.status;
        const errBody = await notionRes.text().catch(() => "");

        if (status === 401) {
          // Token revoked mid-sync
          await supabase
            .from("profiles")
            .update({ notion_sync_enabled: false, updated_at: new Date().toISOString() })
            .eq("id", user.id);
          return res.status(200).json({
            synced,
            total: entries.length,
            error: "Notion access revoked during sync. Reconnect in Settings.",
            errors: [{ id: entry.id, error: "auth_revoked" }],
          });
        }

        if (status === 404) {
          // Database deleted
          await supabase
            .from("profiles")
            .update({
              notion_database_id: null,
              notion_sync_enabled: false,
              updated_at: new Date().toISOString(),
            })
            .eq("id", user.id);
          return res.status(200).json({
            synced,
            total: entries.length,
            error: "Notion database not found. It may have been deleted. Reconnect in Settings.",
            errors: [{ id: entry.id, error: "db_not_found" }],
          });
        }

        console.error(`Notion push failed for ${entry.id}: ${status}`, errBody.slice(0, 300));
        errors.push({ id: entry.id, status, error: errBody.slice(0, 200) });
      }

      // Notion rate limit: 3 req/s → 350ms between writes
      await delay(350);
    } catch (err) {
      console.error(`Sync network error for ${entry.id}:`, err.message);
      errors.push({ id: entry.id, error: err.message });
    }
  }

  return res.status(200).json({
    synced,
    total: entries.length,
    failed: errors.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
