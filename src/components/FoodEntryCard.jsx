export default function FoodEntryCard({ entry, onDelete }) {
  const chips = [
    { v: entry.calories, u: "kcal", c: "var(--color-cal)", round: true },
    { v: entry.protein_g, u: "g P", c: "var(--color-protein)" },
    { v: entry.total_fat_g, u: "g F", c: "var(--color-fat)" },
    { v: entry.total_carbs_g, u: "g C", c: "var(--color-carbs)" },
  ];

  const time = new Date(entry.logged_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="rounded-2xl p-3.5 flex gap-3 items-start"
      style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
    >
      {entry.image_url && (
        <img
          src={entry.image_url}
          alt=""
          className="w-13 h-13 object-cover rounded-xl shrink-0"
          style={{ width: 52, height: 52 }}
        />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-semibold leading-tight">{entry.food_name}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-bark-muted)" }}>
              {time} · {entry.portion_g}g
              {entry.was_edited && (
                <span className="font-semibold" style={{ color: "var(--color-forest)" }}>
                  {" "}· Edited
                </span>
              )}
              {entry.notion_synced && (
                <span style={{ color: "var(--color-bark-muted)" }}> · ✓ Synced</span>
              )}
            </p>
          </div>
          <button
            onClick={() => onDelete(entry.id, entry.image_path)}
            className="text-base leading-none p-1"
            style={{ background: "none", border: "none", color: "var(--color-bark-muted)", cursor: "pointer" }}
          >
            ×
          </button>
        </div>
        <div className="flex gap-2 mt-2 flex-wrap">
          {chips.map((chip, i) => (
            <span
              key={i}
              className="text-xs font-semibold py-0.5 px-2 rounded-md"
              style={{ background: `color-mix(in srgb, ${chip.c} 10%, transparent)`, color: chip.c }}
            >
              {chip.round ? Math.round(chip.v || 0) : (chip.v || 0).toFixed(1)} {chip.u}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
