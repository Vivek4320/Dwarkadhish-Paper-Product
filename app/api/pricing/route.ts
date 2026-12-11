import { NextResponse } from "next/server";
import {
  MAX_QUANTITY,
  MIN_ORDER_QUANTITY,
  PAGE_PRICES,
} from "../../../lib/pricing";

export async function GET() {
  return NextResponse.json(
    {
      pagePrices: PAGE_PRICES,
      minOrderQuantity: MIN_ORDER_QUANTITY,
      maxQuantity: MAX_QUANTITY,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
