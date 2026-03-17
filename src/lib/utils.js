/** Macro field definitions used across the app */
export const MACRO_FIELDS = [
  { key: "calories", label: "Calories", unit: "kcal", color: "var(--color-cal)", indent: false },
  { key: "protein_g", label: "Protein", unit: "g", color: "var(--color-protein)", indent: false },
  { key: "total_fat_g", label: "Total Fat", unit: "g", color: "var(--color-fat)", indent: false },
  { key: "saturated_fat_g", label: "Saturated", unit: "g", color: "var(--color-sfa)", indent: true },
  { key: "mufa_g", label: "MUFA", unit: "g", color: "var(--color-mufa)", indent: true },
  { key: "pufa_g", label: "PUFA", unit: "g", color: "var(--color-pufa)", indent: true },
  { key: "trans_fat_g", label: "Trans Fat", unit: "g", color: "var(--color-trans)", indent: true },
  { key: "omega3_g", label: "Omega-3", unit: "g", color: "var(--color-omega3)", indent: true },
  { key: "omega6_g", label: "Omega-6", unit: "g", color: "var(--color-omega6)", indent: true },
  { key: "total_carbs_g", label: "Total Carbs", unit: "g", color: "var(--color-carbs)", indent: false },
  { key: "fiber_g", label: "Fiber", unit: "g", color: "var(--color-fiber)", indent: true },
  { key: "sugar_g", label: "Sugar", unit: "g", color: "var(--color-sugar)", indent: true },
  { key: "sodium_mg", label: "Sodium", unit: "mg", color: "var(--color-sodium)", indent: false },
];

/** Summary cards shown on the dashboard */
export const SUMMARY_FIELDS = [
  { key: "calories", label: "Calories", unit: "kcal", color: "var(--color-cal)", round: true },
  { key: "protein_g", label: "Protein", unit: "g", color: "var(--color-protein)" },
  { key: "total_fat_g", label: "Fat", unit: "g", color: "var(--color-fat)" },
  { key: "total_carbs_g", label: "Carbs", unit: "g", color: "var(--color-carbs)" },
];

/** Fat breakdown segments for the stacked bar */
export const FAT_SEGMENTS = [
  { key: "saturated_fat_g", label: "SFA", color: "#B85C4A" },
  { key: "mufa_g", label: "MUFA", color: "#8B9E3A" },
  { key: "pufa_g", label: "PUFA", color: "#4A8B8C" },
  { key: "trans_fat_g", label: "Trans", color: "#8B4A4A" },
];

/** Fat legend items */
export const FAT_LEGEND = [
  { key: "saturated_fat_g", label: "Saturated", color: "#B85C4A" },
  { key: "mufa_g", label: "MUFA", color: "#8B9E3A" },
  { key: "pufa_g", label: "PUFA", color: "#4A8B8C" },
  { key: "omega3_g", label: "ω-3", color: "#3A7B9E" },
  { key: "omega6_g", label: "ω-6", color: "#6A7B3E" },
];

/** Confidence badge styles */
export const CONFIDENCE_STYLES = {
  high: { bg: "bg-green-100", text: "text-green-800", label: "High Confidence" },
  medium: { bg: "bg-amber-100", text: "text-amber-800", label: "Medium Confidence" },
  low: { bg: "bg-red-100", text: "text-red-800", label: "Low Confidence" },
};

/** Today's date as YYYY-MM-DD */
export function todayStr() {
  return new Date().toISOString().split("T")[0];
}

/** Format a number for display */
export function fmt(value, round = false) {
  if (value == null) return "0";
  return round ? Math.round(value).toString() : value.toFixed(1);
}

/** Compute daily totals from an array of entries */
export function computeTotals(entries) {
  const totals = {};
  MACRO_FIELDS.forEach((f) => {
    totals[f.key] = entries.reduce((sum, e) => sum + (e[f.key] || 0), 0);
  });
  return totals;
}

/** Compress an image file before upload */
export async function compressImage(file, maxWidthOrHeight = 1200) {
  const imageCompression = (await import("browser-image-compression")).default;
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight,
    useWebWorker: true,
    fileType: "image/jpeg",
  });
}

/** Convert a File to base64 string (without the data URL prefix) */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/** Convert a File to a data URL (for image preview) */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
