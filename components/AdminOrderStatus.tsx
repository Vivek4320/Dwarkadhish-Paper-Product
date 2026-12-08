"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const NEXT: Record<string, string[]> = {
  paid: ["processing"],
  processing: ["shipped"],
  shipped: ["delivered"],
};

export default function AdminOrderStatus({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [refundAttempt, setRefundAttempt] = useState<{
    key: string;
    amountPaise?: number;
  } | null>(null);
  const router = useRouter();
  async function change(next: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/orders/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: next }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not update order.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }
  async function refund() {
    let attempt = refundAttempt;
    if (!attempt) {
      const answer = window.prompt(
        "Refund amount in rupees (leave blank for remaining balance):",
      );
      if (answer === null) return;
      const amountPaise = answer.trim()
        ? Math.round(Number(answer) * 100)
        : undefined;
      if (
        answer.trim() &&
        (!Number.isFinite(amountPaise) || amountPaise! < 1)
      ) {
        setMessage("Enter a valid amount.");
        return;
      }
      attempt = { key: crypto.randomUUID(), amountPaise };
      setRefundAttempt(attempt);
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/orders/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          amountPaise: attempt.amountPaise,
          idempotencyKey: attempt.key,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Refund failed.");
      setMessage(
        data.pending
          ? "Refund is still processing. Retry with the same request if needed."
          : "Refund processed.",
      );
      if (!data.pending) setRefundAttempt(null);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Refund failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-w-[120px] space-y-2">
      {NEXT[status]?.length ? (
        <select
          aria-label="Update order status"
          disabled={busy}
          value=""
          onChange={(e) => void change(e.target.value)}
          className="w-full rounded border border-[#ddd] px-2 py-2 text-[10px]"
        >
          <option value="">Update status</option>
          {NEXT[status].map((next) => (
            <option key={next} value={next}>
              {next}
            </option>
          ))}
        </select>
      ) : null}
      {!["pending", "cancelled", "refunded"].includes(status) && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void refund()}
          className="rounded border border-[#d71920] px-2 py-1 text-[10px] font-semibold text-[#d71920] disabled:opacity-50"
        >
          Refund
        </button>
      )}
      {message && (
        <p role="status" className="text-[10px] text-[#666]">
          {message}
        </p>
      )}
    </div>
  );
}
