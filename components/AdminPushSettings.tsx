"use client";

import { useEffect, useState } from "react";

function decodeApplicationServerKey(key: string): Uint8Array {
  const padded = key + "=".repeat((4 - (key.length % 4)) % 4);
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }
  return bytes;
}

export default function AdminPushSettings() {
  const [supported, setSupported] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      setSupported(false);
      return;
    }
    navigator.serviceWorker
      .getRegistration("/sw.js")
      .then((registration) => registration?.pushManager.getSubscription())
      .then((subscription) => setEnabled(Boolean(subscription)))
      .catch(() => undefined);
  }, []);

  async function toggleNotifications() {
    if (!supported || busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (enabled) {
        const registration =
          await navigator.serviceWorker.getRegistration("/sw.js");
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) {
          await fetch("/api/admin/push/subscriptions", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint: subscription.endpoint }),
          });
          await subscription.unsubscribe();
        }
        setEnabled(false);
        setMessage("Order notifications turned off on this device.");
        return;
      }

      const permission =
        Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;
      if (permission !== "granted") {
        throw new Error("Allow notifications in your browser settings first.");
      }

      const keyResponse = await fetch("/api/admin/push/public-key", {
        cache: "no-store",
      });
      const keyData = await keyResponse.json();
      if (!keyResponse.ok || typeof keyData.publicKey !== "string") {
        throw new Error(
          keyData.error || "Push notifications are not configured yet.",
        );
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeApplicationServerKey(
            keyData.publicKey,
          ) as BufferSource,
        }));
      const saveResponse = await fetch("/api/admin/push/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      const saveData = await saveResponse.json();
      if (!saveResponse.ok) {
        throw new Error(saveData.error || "Could not save this device.");
      }
      setEnabled(true);
      setMessage("This device will receive new paid-order notifications.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not update notification settings.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#eadfc9] bg-[#fffaf1] p-4">
      <div>
        <h2 className="text-sm font-bold text-[#211F1F]">
          New order notifications
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#77716E]">
          {supported
            ? "Get a notification on this device when a payment is confirmed."
            : "This browser does not support web push notifications."}
        </p>
        {message && (
          <p role="status" className="mt-2 text-xs text-[#514B47]">
            {message}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void toggleNotifications()}
        disabled={!supported || busy}
        className="min-h-10 rounded-lg bg-[#D71920] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy
          ? "Saving…"
          : enabled
            ? "Turn off on this device"
            : "Enable notifications"}
      </button>
    </section>
  );
}
