import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";
import { audit } from "../../../../lib/operations";

export async function GET() {
  if (!(await hasAdminSession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    "SELECT sku,stock,reserved,updated_at FROM inventory ORDER BY sku",
  );
  return NextResponse.json({ inventory: result.rows });
}

export async function PUT(request: Request) {
  try {
    if (!(await hasAdminSession()))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { sku, stock } = await request.json();
    if (
      typeof sku !== "string" ||
      !/^\d{3}$/.test(sku) ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      stock > 100000
    )
      return NextResponse.json(
        {
          error:
            "SKU must be a notebook page option and stock must be 0 to 100000.",
        },
        { status: 400 },
      );
    const result = await query(
      "INSERT INTO inventory(sku,stock) VALUES($1,$2) ON CONFLICT(sku) DO UPDATE SET stock=EXCLUDED.stock,updated_at=now() WHERE EXCLUDED.stock >= inventory.reserved RETURNING sku,stock,reserved",
      [sku, stock],
    );
    if (!result.rowCount)
      return NextResponse.json(
        { error: "Stock cannot be lower than currently reserved units." },
        { status: 409 },
      );
    await audit("admin", "inventory.updated", "inventory", sku, { stock });
    return NextResponse.json({ inventory: result.rows[0] });
  } catch (error) {
    console.error("Inventory update failed:", error);
    return NextResponse.json(
      { error: "Could not update inventory." },
      { status: 500 },
    );
  }
}
