import { useState, useRef } from "react";

export default function FoodInput({ onAnalyze, error }) {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer?.files?.[0]);
  };

  const handleSubmit = () => {
    onAnalyze({ text, imageFile, imagePreview });
  };

  const clearImage = (e) => {
    e.stopPropagation();
    setImageFile(null);
    setImagePreview(null);
  };

  const canSubmit = text.trim() || imageFile;

  return (
    <div className="animate-slide-up">
      {error && (
        <div
          className="py-2.5 px-3.5 rounded-xl text-xs mb-4"
          style={{ background: "var(--color-danger-light)", color: "var(--color-danger)" }}
        >
          {error}
        </div>
      )}

      {/* Image Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className="rounded-2xl text-center cursor-pointer transition-all overflow-hidden mb-4"
        style={{
          border: `2px dashed ${dragOver ? "var(--color-forest)" : "var(--color-cream-dark)"}`,
          background: dragOver ? "var(--color-forest-light)" : "white",
          padding: imagePreview ? 0 : "2.5rem",
        }}
      >
        {imagePreview ? (
          <div className="relative">
            <img
              src={imagePreview}
              alt="Food"
              className="w-full block"
              style={{ maxHeight: 260, objectFit: "cover" }}
            />
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white text-base"
              style={{ background: "rgba(0,0,0,0.6)", border: "none", cursor: "pointer" }}
            >
              ×
            </button>
          </div>
        ) : (
          <>
            <div className="text-4xl mb-2">📸</div>
            <p className="text-sm font-medium" style={{ color: "var(--color-bark)" }}>
              Drop a food photo here
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--color-bark-muted)" }}>
              or tap to browse
            </p>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {/* Text Input */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Describe your meal... e.g. 'Grilled salmon fillet ~200g with steamed broccoli and a drizzle of olive oil'"
        className="w-full text-sm py-3.5 px-3.5 rounded-xl resize-y"
        style={{
          fontFamily: "var(--font-sans)",
          border: "1px solid var(--color-cream-dark)",
          background: "white",
          color: "var(--color-bark)",
          minHeight: 80,
          lineHeight: 1.5,
        }}
      />

      {/* Analyze Button */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full mt-4 py-3.5 px-5 rounded-xl text-sm font-semibold text-white transition-all"
        style={{
          fontFamily: "var(--font-sans)",
          background: canSubmit ? "var(--color-forest)" : "var(--color-cream-dark)",
          cursor: canSubmit ? "pointer" : "default",
          border: "none",
        }}
      >
        Analyze with AI
      </button>
    </div>
  );
}
