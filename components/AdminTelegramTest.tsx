"use client";

import { useState } from "react";

export default function AdminTelegramTest() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function sendTest() {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      const response = await fetch("/api/admin/telegram/test", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Telegram test failed.");
      setMessage("Test sent. Check your Telegram bot chat.");
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error ? error.message : "Telegram test failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e5e5] bg-white p-4">
      <div>
        <h2 className="text-sm font-bold">Telegram order alerts</h2>
        <p className="mt-1 text-xs text-[#777]">
          Send a test message to verify bot token and chat ID.
        </p>
        {message && (
          <p
            role={failed ? "alert" : "status"}
            className={`mt-2 text-xs ${failed ? "text-red-700" : "text-emerald-700"}`}
          >
            {message}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void sendTest()}
        disabled={busy}
        className="rounded-lg bg-[#229ED9] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send test Telegram"}
      </button>
    </section>
  );
}
