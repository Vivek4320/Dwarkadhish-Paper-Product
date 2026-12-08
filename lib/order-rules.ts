export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "partially_refunded",
  "refunded",
] as const;
const NEXT: Record<string, string[]> = {
  pending: [],
  paid: ["processing"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  partially_refunded: [],
  refunded: [],
};
export function canTransitionOrder(from: string, to: string) {
  return NEXT[from]?.includes(to) ?? false;
}
export function couponDiscount(
  subtotalPaise: number,
  type: "percent" | "fixed",
  value: number,
) {
  if (
    !Number.isSafeInteger(subtotalPaise) ||
    subtotalPaise < 0 ||
    !Number.isSafeInteger(value) ||
    value < 1
  )
    return 0;
  return type === "percent"
    ? Math.floor((subtotalPaise * Math.min(value, 100)) / 100)
    : Math.min(subtotalPaise, value);
}
