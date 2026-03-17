import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

const NOTION_CLIENT_ID = process.env.NOTION_CLIENT_ID;
const NOTION_REDIRECT_URI = process.env.NOTION_REDIRECT_URI;
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!NOTION_CLIENT_ID || !NOTION_REDIRECT_URI) {
    return res.redirect(302, "/?notion_error=not_configured");
  }

  // ─── Authenticate the user via Supabase cookie or token ───
  // The frontend passes the access token as a query param since this is a redirect flow
  const token = req.query.token;
  if (!token) {
    return res.redirect(302, "/?notion_error=not_authenticated");
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser(token);

  if (authErr || !user) {
    return res.redirect(302, "/?notion_error=invalid_session");
  }

  // ─── Create a secure state token ───
  // This prevents CSRF: only we can map this token back to the user
  const stateToken = randomUUID() + "-" + randomUUID();

  const { error: insertErr } = await supabase.from("oauth_states").insert({
    user_id: user.id,
    state_token: stateToken,
    provider: "notion",
  });

  if (insertErr) {
    console.error("Failed to create state token:", insertErr);
    return res.redirect(302, "/?notion_error=internal");
  }

  // ─── Redirect to Notion OAuth ───
  const notionAuthUrl = new URL("https://api.notion.com/v1/oauth/authorize");
  notionAuthUrl.searchParams.set("client_id", NOTION_CLIENT_ID);
  notionAuthUrl.searchParams.set("response_type", "code");
  notionAuthUrl.searchParams.set("redirect_uri", NOTION_REDIRECT_URI);
  notionAuthUrl.searchParams.set("owner", "user");
  notionAuthUrl.searchParams.set("state", stateToken);

  return res.redirect(302, notionAuthUrl.toString());
}
