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

async function saveSubscription(subscription: PushSubscription) {
  const response = await fetch("/api/admin/push/subscriptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON() }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Could not save this device.");
  }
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
      .then(async (subscription) => {
        if (!subscription) return;
        // The server may have lost this device (new database, expired row).
        await saveSubscription(subscription);
        setEnabled(true);
      })
      .catch((error) =>
        setMessage(
          error instanceof Error
            ? error.message
            : "Could not sync this device.",
        ),
      );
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

      const keyResponse = await fetch("/api/admin/push/public-key", {
        cache: "no-store",
      });
      const keyData = await keyResponse.json();
      if (!keyResponse.ok || typeof keyData.publicKey !== "string") {
        throw new Error(
          keyData.error || "Push notifications are not configured yet.",
        );
      }

      const permission =
        Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;
      if (permission !== "granted") {
        throw new Error("Allow notifications in your browser settings first.");
      }

      await navigator.serviceWorker.register("/sw.js");
      // subscribe() can fail until the worker is active.
      const registration = await navigator.serviceWorker.ready;
      // Drop any old subscription so it always matches the current VAPID key.
      const existing = await registration.pushManager.getSubscription();
      await existing?.unsubscribe();
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeApplicationServerKey(
          keyData.publicKey,
        ) as BufferSource,
      });
      await saveSubscription(subscription);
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

  async function sendTest() {
    setBusy(true);
    setMessage("Sending test…");
    try {
      const response = await fetch("/api/admin/push/test", { method: "POST" });
      const data = await response.json();
      setMessage(data.message || data.error || "Test failed.");
    } catch {
      setMessage("Could not reach the server.");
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
      {enabled && (
        <button
          type="button"
          onClick={() => void sendTest()}
          disabled={busy}
          className="min-h-10 rounded-lg border border-[#D71920] px-4 py-2 text-xs font-bold text-[#D71920] disabled:opacity-50"
        >
          Send test
        </button>
      )}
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
