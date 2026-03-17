import { useState, useEffect } from "react";

export function useOnlineStatus() {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return online;
}

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 text-center py-2 px-4 text-xs font-semibold"
      style={{
        background: "var(--color-danger)",
        color: "white",
      }}
    >
      You're offline — changes will sync when reconnected
    </div>
  );
}
