import { createClient } from "@supabase/supabase-js";

const NOTION_CLIENT_ID = process.env.NOTION_CLIENT_ID;
const NOTION_CLIENT_SECRET = process.env.NOTION_CLIENT_SECRET;
const NOTION_REDIRECT_URI = process.env.NOTION_REDIRECT_URI;
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const NUTRILOG_DB_PROPERTIES = {
  "Food Name": { title: {} },
  Date: { date: {} },
  Time: { rich_text: {} },
  "Portion (g)": { number: { format: "number" } },
  Calories: { number: { format: "number" } },
  "Protein (g)": { number: { format: "number" } },
  "Total Fat (g)": { number: { format: "number" } },
  "Saturated Fat (g)": { number: { format: "number" } },
  "MUFA (g)": { number: { format: "number" } },
  "PUFA (g)": { number: { format: "number" } },
  "Trans Fat (g)": { number: { format: "number" } },
  "Omega-3 (g)": { number: { format: "number" } },
  "Omega-6 (g)": { number: { format: "number" } },
  "Total Carbs (g)": { number: { format: "number" } },
  "Fiber (g)": { number: { format: "number" } },
  "Sugar (g)": { number: { format: "number" } },
  "Sodium (mg)": { number: { format: "number" } },
  Confidence: {
    select: {
      options: [
        { name: "High", color: "green" },
        { name: "Medium", color: "yellow" },
        { name: "Low", color: "red" },
      ],
    },
  },
  "AI Notes": { rich_text: {} },
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code, state, error: notionError } = req.query;

  if (notionError || !code) {
    console.error("Notion OAuth denied or missing code:", notionError);
    return res.redirect(302, `/?notion_error=${encodeURIComponent(notionError || "no_code")}`);
  }

  if (!state) {
    return res.redirect(302, "/?notion_error=missing_state");
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  // ─── Validate state token (CSRF protection) ───
  const { data: stateRow, error: stateErr } = await supabase
    .from("oauth_states")
    .select("user_id, expires_at")
    .eq("state_token", state)
    .eq("provider", "notion")
    .single();

  if (stateErr || !stateRow) {
    console.error("Invalid state token:", state);
    return res.redirect(302, "/?notion_error=invalid_state");
  }

  // Check expiry
  if (new Date(stateRow.expires_at) < new Date()) {
    // Clean up
    await supabase.from("oauth_states").delete().eq("state_token", state);
    return res.redirect(302, "/?notion_error=expired_state");
  }

  const userId = stateRow.user_id;

  // Delete the state token immediately (single-use)
  await supabase.from("oauth_states").delete().eq("state_token", state);

  try {
    // ─── Exchange code for access token ───
    const tokenRes = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${NOTION_CLIENT_ID}:${NOTION_CLIENT_SECRET}`).toString("base64")}`,
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: NOTION_REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error("Token exchange failed:", errText);
      return res.redirect(302, "/?notion_error=token_exchange_failed");
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    const workspaceName = tokenData.workspace_name || null;
    const workspaceIcon = tokenData.workspace_icon || null;

    // ─── Check if user already has a NutriLog database ───
    // Search their workspace for an existing one to avoid duplicates
    let databaseId = null;

    const searchRes = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: "NutriLog",
        filter: { property: "object", value: "database" },
        page_size: 5,
      }),
    });

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const existing = searchData.results?.find(
        (db) => db.title?.[0]?.plain_text === "NutriLog"
      );
      if (existing) {
        databaseId = existing.id;
        console.log("Found existing NutriLog database:", databaseId);
      }
    }

    // ─── Create new database if none exists ───
    if (!databaseId) {
      // Find a parent page
      const pageSearchRes = await fetch("https://api.notion.com/v1/search", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Notion-Version": "2022-06-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          filter: { property: "object", value: "page" },
          page_size: 1,
        }),
      });

      const pageSearchData = await pageSearchRes.json();
      const parentId = pageSearchData.results?.[0]?.id;

      if (parentId) {
        const createDbRes = await fetch("https://api.notion.com/v1/databases", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Notion-Version": "2022-06-28",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            parent: { type: "page_id", page_id: parentId },
            title: [{ type: "text", text: { content: "NutriLog" } }],
            properties: NUTRILOG_DB_PROPERTIES,
          }),
        });

        if (createDbRes.ok) {
          const dbData = await createDbRes.json();
          databaseId = dbData.id;
          console.log("Created new NutriLog database:", databaseId);
        } else {
          const errText = await createDbRes.text();
          console.error("Failed to create Notion DB:", errText);
          // Still save the token - user can create the DB manually
        }
      } else {
        console.warn("No accessible pages in workspace. Token saved but no DB created.");
      }
    }

    // ─── Store credentials ───
    const { error: updateErr } = await supabase
      .from("profiles")
      .update({
        notion_access_token: accessToken,
        notion_database_id: databaseId,
        notion_sync_enabled: !!databaseId,
        notion_workspace_name: workspaceName,
        notion_workspace_icon: workspaceIcon,
        notion_connected_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (updateErr) {
      console.error("Failed to save Notion credentials:", updateErr);
      return res.redirect(302, "/?notion_error=save_failed");
    }

    const status = databaseId ? "notion_connected=true" : "notion_connected=true&notion_no_db=true";
    return res.redirect(302, `/?${status}`);
  } catch (err) {
    console.error("Notion callback error:", err);
    return res.redirect(302, "/?notion_error=internal");
  }
}
