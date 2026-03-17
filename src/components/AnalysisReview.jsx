import { useState } from "react";
import { MACRO_FIELDS, CONFIDENCE_STYLES } from "../lib/utils";

export default function AnalysisReview({ analysis, imagePreview, onLog, onDiscard }) {
  const [edited, setEdited] = useState({ ...analysis });
  const [changedFields, setChangedFields] = useState(new Set());

  const updateField = (key, value) => {
    const num = parseFloat(value);
    setEdited((prev) => ({
      ...prev,
      [key]: isNaN(num) ? 0 : Math.round(num * 10) / 10,
    }));
    setChangedFields((prev) => new Set(prev).add(key));
  };

  const handleLog = () => {
    onLog({
      ...edited,
      was_edited: changedFields.size > 0,
      edited_fields: Array.from(changedFields),
    });
  };

  const conf = CONFIDENCE_STYLES[edited.confidence];

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2
            className="text-xl"
            style={{ fontFamily: "var(--font-serif)", fontWeight: 400 }}
          >
            {edited.food_name}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--color-bark-muted)" }}>
            ~{edited.portion_g}g portion
          </p>
        </div>
        {conf && (
          <span className={`text-xs font-semibold py-1 px-2.5 rounded-full ${conf.bg} ${conf.text}`}>
            {conf.label}
          </span>
        )}
      </div>

      {/* Image */}
      {imagePreview && (
        <img
          src={imagePreview}
          alt="Food"
          className="w-full rounded-xl mb-4"
          style={{ maxHeight: 180, objectFit: "cover" }}
        />
      )}

      {/* AI Notes */}
      {edited.notes && (
        <div
          className="py-2.5 px-3.5 rounded-xl text-xs mb-4"
          style={{ background: "var(--color-amber-light)", color: "#7A5A1A", lineHeight: 1.5 }}
        >
          <strong>AI Notes:</strong> {edited.notes}
        </div>
      )}

      {/* Section label */}
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-2.5"
        style={{ color: "var(--color-bark-muted)", letterSpacing: "0.08em" }}
      >
        Nutritional Breakdown — tap to edit
      </p>

      {/* Macro table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
      >
        {MACRO_FIELDS.map((field, i) => {
          const isEdited = changedFields.has(field.key);
          return (
            <div
              key={field.key}
              className="flex items-center justify-between"
              style={{
                padding: field.indent ? "8px 14px 8px 32px" : "10px 14px",
                borderBottom: i < MACRO_FIELDS.length - 1 ? "1px solid var(--color-cream-dark)" : "none",
                background: isEdited ? "#FAFFF8" : "transparent",
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ background: field.color }}
                />
                <span
                  className="text-sm"
                  style={{ fontWeight: field.indent ? 400 : 500, fontSize: field.indent ? 13 : 14 }}
                >
                  {field.label}
                </span>
                {isEdited && (
                  <span className="text-[9px] font-semibold" style={{ color: "var(--color-forest)" }}>
                    EDITED
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.1"
                  value={edited[field.key] ?? 0}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  className="w-[70px] text-right text-sm font-medium py-1 px-1.5 rounded-md"
                  style={{
                    fontFamily: "var(--font-sans)",
                    border: "1px solid transparent",
                    background: "transparent",
                    color: "var(--color-bark)",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--color-cream-dark)")}
                  onBlur={(e) => (e.target.style.borderColor = "transparent")}
                />
                <span className="text-xs w-7" style={{ color: "var(--color-bark-muted)" }}>
                  {field.unit}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2.5 mt-5">
        <button
          onClick={onDiscard}
          className="flex-1 py-3 px-4 rounded-xl text-sm font-medium"
          style={{
            fontFamily: "var(--font-sans)",
            border: "1px solid var(--color-cream-dark)",
            background: "white",
            color: "var(--color-bark)",
            cursor: "pointer",
          }}
        >
          Discard
        </button>
        <button
          onClick={handleLog}
          className="flex-[2] py-3 px-4 rounded-xl text-sm font-semibold text-white"
          style={{
            fontFamily: "var(--font-sans)",
            background: "var(--color-forest)",
            border: "none",
            cursor: "pointer",
          }}
        >
          Log This Meal
        </button>
      </div>
    </div>
  );
}
