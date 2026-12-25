import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../../lib/admin-auth";
import { isUuid } from "../../../../../../lib/cart-owner";
import { query } from "../../../../../../lib/db";
import { MAX_PHOTO_BYTES, savePhoto } from "../../../../../../lib/photo-store";

export const runtime = "nodejs";

/** Save the fully composed back + yellow spine + front artwork as a private object. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!(await hasAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: orderId } = await params;
    if (!isUuid(orderId)) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const contentType = request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim();
    if (contentType !== "image/jpeg") {
      return NextResponse.json(
        { error: "A JPG design image is required." },
        { status: 415 },
      );
    }

    const data = Buffer.from(await request.arrayBuffer());
    if (
      data.length < 4 ||
      data.length > MAX_PHOTO_BYTES * 8 ||
      data[0] !== 0xff ||
      data[1] !== 0xd8 ||
      data[2] !== 0xff
    ) {
      return NextResponse.json(
        { error: "The final design image is invalid or too large." },
        { status: 413 },
      );
    }

    const found = await query<{
      owner: string;
      item: Record<string, unknown> | string;
    }>("SELECT owner, item FROM customer_orders WHERE id = $1", [orderId]);
    const order = found.rows[0];
    if (!order)
      return NextResponse.json({ error: "Order not found." }, { status: 404 });

    const item =
      typeof order.item === "string" ? JSON.parse(order.item) : order.item;
    if (typeof item.finalDesignPhotoId === "string") {
      return NextResponse.json({
        id: item.finalDesignPhotoId,
        url: "/api/photos/" + item.finalDesignPhotoId,
        alreadySaved: true,
      });
    }

    const photoId = await savePhoto(order.owner, "image/jpeg", data, "images");
    const updated = await query(
      "UPDATE customer_orders SET item = jsonb_set(item, '{finalDesignPhotoId}', to_jsonb($2::text), true), updated_at = now() WHERE id = $1 AND NOT (item ? 'finalDesignPhotoId') RETURNING id",
      [orderId, photoId],
    );

    if (!updated.rowCount) {
      // A concurrent admin request saved the image first; avoid exposing a duplicate.
      const latest = await query<{ item: Record<string, unknown> | string }>(
        "SELECT item FROM customer_orders WHERE id = $1",
        [orderId],
      );
      const latestItem =
        typeof latest.rows[0]?.item === "string"
          ? JSON.parse(latest.rows[0].item as string)
          : latest.rows[0]?.item;
      return NextResponse.json({
        id: latestItem?.finalDesignPhotoId || photoId,
        url: "/api/photos/" + (latestItem?.finalDesignPhotoId || photoId),
        alreadySaved: true,
      });
    }

    return NextResponse.json(
      { id: photoId, url: "/api/photos/" + photoId },
      { status: 201 },
    );
  } catch (error) {
    console.error("Final order design storage failed:", error);
    return NextResponse.json(
      { error: "Could not save the final design image." },
      { status: 500 },
    );
  }
}
