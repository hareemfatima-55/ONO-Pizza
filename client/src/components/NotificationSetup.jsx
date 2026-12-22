import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export default function NotificationSetup() {
  const [status, setStatus] = useState("idle");

  // The actual subscribe + save-to-database logic, pulled into its own
  // function so it can run both from the button click AND automatically
  // on page load if permission was already granted previously — this is
  // the fix: granted permission alone doesn't mean a subscription was
  // ever actually saved, so we always (re)confirm it for real.
  async function subscribeDevice() {
    const registration = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });

    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.error("Subscribe save failed:", res.status, data);
      return false;
    }
    return true;
  }

  useEffect(() => {
    const id = setTimeout(async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setStatus("unsupported");
        return;
      }

      if (Notification.permission === "granted") {
        // Permission already granted from a previous visit — silently
        // re-confirm the subscription is actually saved, rather than
        // just assuming it is.
        try {
          const ok = await subscribeDevice();
          setStatus(ok ? "enabled" : "error");
        } catch {
          setStatus("error");
        }
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  async function enableNotifications() {
    setStatus("subscribing");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        return;
      }
      const ok = await subscribeDevice();
      setStatus(ok ? "enabled" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "unsupported") return null;

  if (status === "enabled") {
    return <span className="font-body text-xs text-amber">🔔 Notifications on</span>;
  }

  return (
    <button
      onClick={enableNotifications}
      disabled={status === "subscribing"}
      className="font-body text-xs text-stone underline hover:text-ink disabled:opacity-50"
    >
      {status === "subscribing"
        ? "Enabling..."
        : status === "denied"
          ? "Notifications blocked — check browser settings"
          : status === "error"
            ? "Couldn't enable — try again"
            : "🔔 Enable order notifications"}
    </button>
  );
}
