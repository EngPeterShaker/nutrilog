import { createClient } from "@supabase/supabase-js";
import { authenticateRequest } from "../_lib/auth.js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { user, error: authErr } = await authenticateRequest(req.headers.authorization);
  if (authErr) return res.status(401).json({ error: authErr });

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  const { data: profile } = await supabase
    .from("profiles")
    .select("notion_access_token, notion_database_id, notion_sync_enabled, notion_workspace_name, notion_workspace_icon, notion_connected_at")
    .eq("id", user.id)
    .single();

  if (!profile?.notion_access_token) {
    return res.status(200).json({
      connected: false,
      configured: !!(process.env.NOTION_CLIENT_ID),
    });
  }

  // Verify token is still valid
  let tokenValid = false;
  try {
    const verifyRes = await fetch("https://api.notion.com/v1/users/me", {
      headers: {
        Authorization: `Bearer ${profile.notion_access_token}`,
        "Notion-Version": "2022-06-28",
      },
    });
    tokenValid = verifyRes.ok;
  } catch {
    tokenValid = false;
  }

  if (!tokenValid) {
    // Mark as disconnected
    await supabase
      .from("profiles")
      .update({ notion_sync_enabled: false, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    return res.status(200).json({
      connected: false,
      was_connected: true,
      reason: "token_revoked",
      configured: true,
    });
  }

  // Count unsynced entries
  const { count } = await supabase
    .from("food_entries")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("notion_synced", false);

  return res.status(200).json({
    connected: true,
    sync_enabled: profile.notion_sync_enabled,
    has_database: !!profile.notion_database_id,
    workspace_name: profile.notion_workspace_name,
    workspace_icon: profile.notion_workspace_icon,
    connected_at: profile.notion_connected_at,
    unsynced_count: count || 0,
    configured: true,
  });
}
