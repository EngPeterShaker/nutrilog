import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { getNotionStatus, getNotionConnectUrl } from "../lib/api";
import { useToast } from "./Toast";

export default function Settings({ user, onClose }) {
  const toast = useToast();

  // Goals
  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [proteinGoal, setProteinGoal] = useState(150);
  const [fatGoal, setFatGoal] = useState(70);
  const [carbGoal, setCarbGoal] = useState(250);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Notion
  const [notion, setNotion] = useState({ loading: true, connected: false, configured: false });
  const [disconnecting, setDisconnecting] = useState(false);

  // Load goals
  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("daily_calorie_goal, daily_protein_goal_g, daily_fat_goal_g, daily_carb_goal_g")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setCalorieGoal(data.daily_calorie_goal || 2000);
          setProteinGoal(data.daily_protein_goal_g || 150);
          setFatGoal(data.daily_fat_goal_g || 70);
          setCarbGoal(data.daily_carb_goal_g || 250);
        }
      });
  }, [user]);

  // Load Notion status
  useEffect(() => {
    if (!user) return;
    getNotionStatus()
      .then((status) => setNotion({ loading: false, ...status }))
      .catch(() => setNotion({ loading: false, connected: false, configured: false }));
  }, [user]);

  // Check URL params for Notion callback results
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("notion_connected") === "true") {
      toast?.success("Notion connected successfully!");
      setNotion((prev) => ({ ...prev, connected: true, sync_enabled: true }));
      // Clean URL
      window.history.replaceState({}, "", window.location.pathname);
    }
    if (params.get("notion_error")) {
      const err = params.get("notion_error");
      const messages = {
        not_configured: "Notion integration is not configured on this server.",
        not_authenticated: "Please log in before connecting Notion.",
        invalid_session: "Your session expired. Please log in again.",
        invalid_state: "OAuth verification failed. Please try again.",
        expired_state: "The connection request expired. Please try again.",
        token_exchange_failed: "Failed to connect to Notion. Please try again.",
        save_failed: "Connected to Notion but failed to save. Try again.",
        internal: "Something went wrong. Please try again.",
      };
      toast?.error(messages[err] || `Notion error: ${err}`);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [toast]);

  const saveGoals = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        daily_calorie_goal: calorieGoal,
        daily_protein_goal_g: proteinGoal,
        daily_fat_goal_g: fatGoal,
        daily_carb_goal_g: carbGoal,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);
    if (!error) {
      setSaved(true);
      toast?.success("Goals saved.");
      setTimeout(() => setSaved(false), 2000);
    } else {
      toast?.error("Failed to save goals.");
    }
  };

  const connectNotion = async () => {
    try {
      const url = await getNotionConnectUrl();
      window.location.href = url;
    } catch (err) {
      toast?.error(err.message || "Failed to start Notion connection.");
    }
  };

  const disconnectNotion = async () => {
    if (!confirm("Disconnect Notion? Existing synced data in Notion will remain.")) return;
    setDisconnecting(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        notion_access_token: null,
        notion_database_id: null,
        notion_sync_enabled: false,
        notion_workspace_name: null,
        notion_workspace_icon: null,
        notion_connected_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setDisconnecting(false);
    if (!error) {
      setNotion({ loading: false, connected: false, configured: true });
      toast?.success("Notion disconnected.");
    } else {
      toast?.error("Failed to disconnect.");
    }
  };

  const exportAllData = async () => {
    const { data } = await supabase
      .from("food_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: true });

    if (!data?.length) {
      toast?.info("No data to export.");
      return;
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nutrilog-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast?.success(`Exported ${data.length} entries.`);
  };

  const deleteAccount = async () => {
    if (!confirm("Delete your account and ALL data? This cannot be undone.")) return;
    const answer = prompt("Type DELETE to confirm:");
    if (answer !== "DELETE") return;

    await supabase.from("food_entries").delete().eq("user_id", user.id);
    await supabase.from("daily_summaries").delete().eq("user_id", user.id);
    await supabase.from("api_usage").delete().eq("user_id", user.id);
    await supabase.from("profiles").delete().eq("id", user.id);
    await supabase.auth.signOut();
  };

  const fieldStyle = {
    fontFamily: "var(--font-sans)",
    border: "1px solid var(--color-cream-dark)",
    background: "var(--color-cream)",
    color: "var(--color-bark)",
  };

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl" style={{ fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-forest)" }}>
          Settings
        </h2>
        <button onClick={onClose} className="text-xs font-semibold py-1.5 px-3 rounded-lg"
          style={{ border: "1px solid var(--color-cream-dark)", background: "white", color: "var(--color-bark-muted)", cursor: "pointer" }}>
          Done
        </button>
      </div>

      {/* ─── Daily Goals ─── */}
      <Section label="Daily Goals">
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Calories", value: calorieGoal, set: setCalorieGoal, unit: "kcal", color: "var(--color-cal)" },
            { label: "Protein", value: proteinGoal, set: setProteinGoal, unit: "g", color: "var(--color-protein)" },
            { label: "Fat", value: fatGoal, set: setFatGoal, unit: "g", color: "var(--color-fat)" },
            { label: "Carbs", value: carbGoal, set: setCarbGoal, unit: "g", color: "var(--color-carbs)" },
          ].map((field) => (
            <div key={field.label}>
              <label className="text-xs font-medium flex items-center gap-1.5 mb-1" style={{ color: "var(--color-bark-muted)" }}>
                <div className="w-2 h-2 rounded-sm" style={{ background: field.color }} />
                {field.label} ({field.unit})
              </label>
              <input type="number" value={field.value}
                onChange={(e) => field.set(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full text-sm py-2 px-3 rounded-lg" style={fieldStyle} />
            </div>
          ))}
        </div>
        <button onClick={saveGoals} disabled={saving}
          className="w-full mt-3 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: "var(--color-forest)", opacity: saving ? 0.6 : 1, border: "none", cursor: saving ? "wait" : "pointer" }}>
          {saved ? "✓ Saved" : saving ? "Saving..." : "Save Goals"}
        </button>
      </Section>

      {/* ─── Notion Integration ─── */}
      <Section label="Notion Integration">
        {notion.loading ? (
          <div className="text-center py-4">
            <p className="text-xs" style={{ color: "var(--color-bark-muted)" }}>Checking connection...</p>
          </div>
        ) : notion.connected ? (
          <div>
            {/* Connection status */}
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--color-forest)" }} />
              <div>
                <span className="text-sm font-medium" style={{ color: "var(--color-forest)" }}>
                  Connected
                </span>
                {notion.workspace_name && (
                  <span className="text-xs ml-1.5" style={{ color: "var(--color-bark-muted)" }}>
                    to {notion.workspace_name}
                  </span>
                )}
              </div>
            </div>

            {/* Status details */}
            <div className="rounded-xl p-3 mb-3" style={{ background: "var(--color-forest-light)" }}>
              {notion.has_database ? (
                <p className="text-xs" style={{ color: "var(--color-forest)", lineHeight: 1.5 }}>
                  NutriLog database is set up. Use the "Sync" button on your dashboard to push entries to Notion.
                  {notion.unsynced_count > 0 && (
                    <strong> You have {notion.unsynced_count} unsynced {notion.unsynced_count === 1 ? "entry" : "entries"}.</strong>
                  )}
                </p>
              ) : (
                <p className="text-xs" style={{ color: "#7A5A1A", lineHeight: 1.5 }}>
                  Connected but no database was created. This usually means you didn't grant access to any pages during setup. Disconnect and reconnect, making sure to select a page when Notion asks.
                </p>
              )}
            </div>

            {notion.connected_at && (
              <p className="text-[10px] mb-3" style={{ color: "var(--color-bark-muted)" }}>
                Connected {new Date(notion.connected_at).toLocaleDateString(undefined, {
                  month: "short", day: "numeric", year: "numeric",
                })}
              </p>
            )}

            <button onClick={disconnectNotion} disabled={disconnecting}
              className="text-xs font-medium py-2 px-3 rounded-lg"
              style={{
                border: "1px solid var(--color-danger)",
                background: "var(--color-danger-light)",
                color: "var(--color-danger)",
                cursor: disconnecting ? "wait" : "pointer",
                opacity: disconnecting ? 0.6 : 1,
              }}>
              {disconnecting ? "Disconnecting..." : "Disconnect Notion"}
            </button>
          </div>
        ) : notion.was_connected ? (
          <div>
            <div className="rounded-xl p-3 mb-3" style={{ background: "var(--color-amber-light)" }}>
              <p className="text-xs" style={{ color: "#7A5A1A", lineHeight: 1.5 }}>
                Your Notion access was revoked. This can happen if you removed the integration from Notion's settings. Reconnect to resume syncing.
              </p>
            </div>
            <button onClick={connectNotion}
              className="w-full py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: "white", border: "1px solid var(--color-cream-dark)", color: "var(--color-bark)", cursor: "pointer" }}>
              🔗 Reconnect Notion
            </button>
          </div>
        ) : notion.configured ? (
          <div>
            <p className="text-xs mb-3" style={{ color: "var(--color-bark-muted)", lineHeight: 1.5 }}>
              Connect your Notion workspace to sync food entries. A NutriLog database will be created automatically in a page you choose.
            </p>
            <button onClick={connectNotion}
              className="w-full py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: "white", border: "1px solid var(--color-cream-dark)", color: "var(--color-bark)", cursor: "pointer" }}>
              🔗 Connect Notion
            </button>
          </div>
        ) : (
          <div>
            <p className="text-xs" style={{ color: "var(--color-bark-muted)", lineHeight: 1.5 }}>
              Notion integration is not configured on this instance. The server admin needs to set <code style={{ fontSize: 10 }}>NOTION_CLIENT_ID</code> and <code style={{ fontSize: 10 }}>NOTION_CLIENT_SECRET</code> environment variables.
            </p>
          </div>
        )}
      </Section>

      {/* ─── Data ─── */}
      <Section label="Your Data">
        <button onClick={exportAllData}
          className="w-full py-2.5 rounded-xl text-sm font-medium mb-2"
          style={{ border: "1px solid var(--color-cream-dark)", background: "var(--color-cream)", color: "var(--color-bark)", cursor: "pointer" }}>
          📥 Export All Data (JSON)
        </button>
        <p className="text-xs" style={{ color: "var(--color-bark-muted)", lineHeight: 1.5 }}>
          Downloads all your food entries as a JSON file. Your data, your control.
        </p>
      </Section>

      {/* ─── Danger Zone ─── */}
      <div className="rounded-2xl p-4" style={{ background: "var(--color-danger-light)", border: "1px solid var(--color-danger)" }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-danger)" }}>
          Danger Zone
        </p>
        <button onClick={deleteAccount}
          className="text-xs font-medium py-2 px-3 rounded-lg"
          style={{ border: "1px solid var(--color-danger)", background: "white", color: "var(--color-danger)", cursor: "pointer" }}>
          Delete Account & All Data
        </button>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <section className="rounded-2xl p-4 mb-4" style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}>
      <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}>
        {label}
      </p>
      {children}
    </section>
  );
}
