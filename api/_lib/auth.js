import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Check and increment rate limit for a user.
 * Returns { allowed: boolean, remaining: number, limit: number }
 */
export async function checkRateLimit(userId, limit = 15) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
  const today = new Date().toISOString().split("T")[0];

  // Get or create today's usage record
  const { data: existing } = await supabase
    .from("api_usage")
    .select("id, count")
    .eq("user_id", userId)
    .eq("date", today)
    .single();

  if (existing) {
    if (existing.count >= limit) {
      return { allowed: false, remaining: 0, limit };
    }
    // Increment
    await supabase
      .from("api_usage")
      .update({ count: existing.count + 1, updated_at: new Date().toISOString() })
      .eq("id", existing.id);

    return { allowed: true, remaining: limit - existing.count - 1, limit };
  }

  // First use today
  await supabase.from("api_usage").insert({
    user_id: userId,
    date: today,
    count: 1,
  });

  return { allowed: true, remaining: limit - 1, limit };
}

/**
 * Validate a Supabase JWT and return the user.
 */
export async function authenticateRequest(authHeader) {
  if (!authHeader?.startsWith("Bearer ")) {
    return { user: null, error: "Missing authorization" };
  }

  const token = authHeader.split(" ")[1];
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return { user: null, error: "Invalid token" };
  }

  return { user, error: null };
}
