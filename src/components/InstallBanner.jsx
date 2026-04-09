import { useState, useEffect } from "react";

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // Check if previously dismissed this session
    if (sessionStorage.getItem("pwa-dismissed")) {
      setDismissed(true);
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);

    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === "accepted";
  };

  const dismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("pwa-dismissed", "1");
  };

  return {
    canInstall: !!deferredPrompt && !isInstalled && !dismissed,
    isInstalled,
    install,
    dismiss,
  };
}

export function InstallBanner() {
  const { canInstall, install, dismiss } = usePWAInstall();

  if (!canInstall) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40"
      style={{ animation: "slide-up 0.3s ease-out" }}
    >
      <div
        className="max-w-xl mx-auto p-4"
        style={{ background: "var(--color-cream)" }}
      >
        <div
          className="flex items-center gap-3 p-3.5 rounded-2xl shadow-lg"
          style={{
            background: "white",
            border: "1px solid var(--color-cream-dark)",
            boxShadow: "0 -2px 20px rgba(0,0,0,0.08)",
          }}
        >
          <img src="/icons/icon-192.png" alt="NutriLog" className="shrink-0" style={{ width: "40px", height: "40px", borderRadius: "10px" }} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: "var(--color-bark)" }}>
              Add NutriLog to Home Screen
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-bark-muted)" }}>
              Quick access, works offline
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={dismiss}
              className="text-xs py-2 px-3 rounded-lg"
              style={{
                background: "transparent",
                border: "1px solid var(--color-cream-dark)",
                color: "var(--color-bark-muted)",
                cursor: "pointer",
              }}
            >
              Later
            </button>
            <button
              onClick={install}
              className="text-xs font-semibold py-2 px-3 rounded-lg text-white"
              style={{
                background: "var(--color-forest)",
                border: "none",
                cursor: "pointer",
              }}
            >
              Install
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
