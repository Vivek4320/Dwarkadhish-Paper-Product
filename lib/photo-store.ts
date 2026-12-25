import { query } from "./db";
import { createHash, createHmac, randomUUID } from "node:crypto";

/**
 * Customer photos use configured S3-compatible storage, with PostgreSQL bytea
 * as a local-development fallback. Nothing else in the app touches photo bytes.
 */

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTOS_PER_OWNER = 60;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Checks the real file signature, not just the Content-Type header. */
export function sniffImageType(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)
    return "image/jpeg";
  if (
    b.length > 8 &&
    b[0] === 0x89 &&
    b.subarray(1, 4).toString("latin1") === "PNG"
  )
    return "image/png";
  if (
    b.length > 12 &&
    b.subarray(0, 4).toString("latin1") === "RIFF" &&
    b.subarray(8, 12).toString("latin1") === "WEBP"
  )
    return "image/webp";
  return null;
}

export async function countPhotos(owner: string): Promise<number> {
  const r = await query<{ n: string }>(
    "SELECT count(*) AS n FROM photos WHERE owner = $1",
    [owner],
  );
  return Number(r.rows[0].n);
}

export async function savePhoto(
  owner: string,
  mime: string,
  data: Buffer,
  folder: "customer-photos" | "images" = "customer-photos",
): Promise<string> {
  const storageKey = await putObject(data, mime, folder);
  const r = await query<{ id: string }>(
    "INSERT INTO photos (owner, mime, size, data, storage_key) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [owner, mime, data.length, storageKey ? null : data, storageKey],
  );
  return r.rows[0].id;
}

export async function loadPhoto(
  id: string,
): Promise<{ mime: string; data: Buffer } | null> {
  const r = await query<{
    mime: string;
    data: Buffer | null;
    storage_key: string | null;
  }>("SELECT mime, data, storage_key FROM photos WHERE id = $1", [id]);
  const photo = r.rows[0];
  if (!photo) return null;
  if (photo.storage_key) {
    const data = await getObject(photo.storage_key);
    return data ? { mime: photo.mime, data } : null;
  }
  return photo.data ? { mime: photo.mime, data: photo.data } : null;
}

function objectConfig() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "");
  const bucket = process.env.NEON_STORAGE_BUCKET;
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION;
  if (!endpoint || !bucket || !accessKey || !secretKey || !region) return null;
  return { endpoint, bucket, accessKey, secretKey, region };
}

async function objectRequest(
  method: "PUT" | "GET" | "DELETE",
  key: string,
  data?: Buffer,
  mime?: string,
) {
  const config = objectConfig();
  if (!config) throw new Error("Neon Object Storage is not configured.");
  const date = new Date();
  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const shortDate = amzDate.slice(0, 8);
  const url = new URL(
    `${config.endpoint}/${config.bucket}/${key.split("/").map(encodeURIComponent).join("/")}`,
  );
  const host = url.host;
  const payloadHash = createHash("sha256")
    .update(data || Buffer.alloc(0))
    .digest("hex");
  const headers: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (mime) headers["content-type"] = mime;
  const signedHeaders = [...Object.keys(headers), "host"].sort().join(";");
  const canonical: Record<string, string> = { ...headers, host };
  const canonicalHeaders = Object.keys(canonical)
    .sort()
    .map((name) => `${name}:${canonical[name].trim()}\n`)
    .join("");
  const canonicalRequest = [
    method,
    url.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");
  const scope = `${shortDate}/${config.region}/s3/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n${createHash("sha256").update(canonicalRequest).digest("hex")}`;
  const hmac = (secret: Buffer | string, value: string) =>
    createHmac("sha256", secret).update(value).digest();
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${config.secretKey}`, shortDate), config.region), "s3"),
    "aws4_request",
  );
  headers.authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${hmac(signingKey, stringToSign).toString("hex")}`;
  const response = await fetch(url, {
    method,
    headers,
    body: data as unknown as BodyInit | undefined,
    cache: "no-store",
  });
  if (!response.ok)
    throw new Error(`Object storage returned ${response.status}`);
  return method === "GET" ? Buffer.from(await response.arrayBuffer()) : true;
}

async function putObject(
  data: Buffer,
  mime: string,
  folder: "customer-photos" | "images",
): Promise<string | null> {
  if (!objectConfig()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Neon Object Storage environment variables are missing.");
    }
    return null;
  }
  const key = folder + "/" + randomUUID();
  await objectRequest("PUT", key, data, mime);
  return key;
}

async function getObject(key: string) {
  return (await objectRequest("GET", key)) as Buffer | null;
}

export async function ownsPhoto(owner: string, id: string): Promise<boolean> {
  const r = await query("SELECT 1 FROM photos WHERE id = $1 AND owner = $2", [
    id,
    owner,
  ]);
  return r.rows.length > 0;
}

/** Deletes photos that no cart item uses any more. */
export async function deleteUnusedPhotos(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const removed = await query<{ storage_key: string | null }>(
    `DELETE FROM photos p
      WHERE p.id = ANY($1::uuid[])
        AND NOT EXISTS (
          SELECT 1 FROM cart_items c
           WHERE c.front_photo_id = p.id OR c.back_photo_id = p.id)
        AND NOT EXISTS (
          SELECT 1 FROM customer_orders o WHERE o.item::text LIKE '%' || p.id::text || '%')
      RETURNING storage_key`,
    [ids],
  );
  await deleteObjects(
    removed.rows.flatMap((row) => (row.storage_key ? [row.storage_key] : [])),
  );
}

/**
 * Housekeeping, run opportunistically on uploads: drops carts untouched for 30
 * days and photos nobody uses (e.g. an upload whose "add to cart" failed).
 * Keeps the free database small.
 */
export async function cleanup(): Promise<void> {
  await query(
    "DELETE FROM cart_items WHERE updated_at < now() - interval '30 days'",
  );
  const removed = await query<{ storage_key: string | null }>(
    `DELETE FROM photos p
      WHERE p.created_at < now() - interval '1 day'
        AND NOT EXISTS (
          SELECT 1 FROM cart_items c
           WHERE c.front_photo_id = p.id OR c.back_photo_id = p.id)
        AND NOT EXISTS (
          SELECT 1 FROM customer_orders o WHERE o.item::text LIKE '%' || p.id::text || '%')
      RETURNING storage_key`,
  );
  await deleteObjects(
    removed.rows.flatMap((row) => (row.storage_key ? [row.storage_key] : [])),
  );
}

async function deleteObjects(keys: string[]) {
  await Promise.all(
    keys.map(async (key) => {
      try {
        await objectRequest("DELETE", key);
      } catch (error) {
        console.error("Could not delete stored customer photo", error);
      }
    }),
  );
}
