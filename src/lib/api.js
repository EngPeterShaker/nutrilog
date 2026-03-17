import { supabase } from "./supabase";

/**
 * Call the /api/analyze endpoint with food text and/or image.
 * Returns the parsed macro breakdown object.
 */
export async function analyzeFood({ text, imageBase64, imageType }) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("Not authenticated");

  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      text: text || undefined,
      image_base64: imageBase64 || undefined,
      image_type: imageType || undefined,
    }),
  });

  if (res.status === 429) {
    const data = await res.json();
    throw new Error(data.error || "Daily analysis limit reached. Try again tomorrow.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Analysis failed");
  }

  const data = await res.json();

  // Attach rate limit info from response header
  const remainingHeader = res.headers.get("X-RateLimit-Remaining");
  if (remainingHeader !== null) {
    data.remaining = parseInt(remainingHeader, 10);
  }

  return data;
}

/**
 * Sync unsynced entries to Notion.
 */
export async function syncToNotion(entryIds) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("Not authenticated");

  const res = await fetch("/api/notion/sync", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ entry_ids: entryIds }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Notion sync failed");
  }

  return res.json();
}

/**
 * Check Notion connection status.
 */
export async function getNotionStatus() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("Not authenticated");

  const res = await fetch("/api/notion/status", {
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Failed to check Notion status");
  }

  return res.json();
}

/**
 * Get the Notion connect URL (passes auth token for secure OAuth flow).
 */
export async function getNotionConnectUrl() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("Not authenticated");

  return `/api/notion/connect?token=${encodeURIComponent(session.access_token)}`;
}
