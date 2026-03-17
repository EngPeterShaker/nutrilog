import { useState, useEffect, useCallback, createContext, useContext } from "react";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

const STYLES = {
  success: { bg: "var(--color-forest-light)", border: "var(--color-forest)", text: "var(--color-forest)", icon: "✓" },
  error: { bg: "var(--color-danger-light)", border: "var(--color-danger)", text: "var(--color-danger)", icon: "✕" },
  info: { bg: "var(--color-amber-light)", border: "var(--color-amber)", text: "#7A5A1A", icon: "ℹ" },
  warning: { bg: "#FFF8E1", border: "#F9A825", text: "#7A5A1A", icon: "⚠" },
};

function Toast({ id, message, type = "info", onDismiss }) {
  const s = STYLES[type] || STYLES.info;

  useEffect(() => {
    const t = setTimeout(() => onDismiss(id), 4000);
    return () => clearTimeout(t);
  }, [id, onDismiss]);

  return (
    <div
      className="flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm"
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.text,
        animation: "slide-up 0.25s ease-out",
      }}
    >
      <span className="text-base shrink-0">{s.icon}</span>
      <span className="flex-1 leading-snug">{message}</span>
      <button
        onClick={() => onDismiss(id)}
        className="text-base opacity-60 hover:opacity-100 shrink-0"
        style={{ background: "none", border: "none", color: s.text, cursor: "pointer" }}
      >
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    setToasts((prev) => [...prev.slice(-4), { id, message, type }]); // keep max 5
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg) => addToast(msg, "success"),
    error: (msg) => addToast(msg, "error"),
    info: (msg) => addToast(msg, "info"),
    warning: (msg) => addToast(msg, "warning"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast container */}
      <div
        className="fixed bottom-4 left-1/2 flex flex-col gap-2 z-50 pointer-events-none"
        style={{ transform: "translateX(-50%)", maxWidth: "min(400px, calc(100vw - 2rem))" }}
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast {...t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
