import { Pool, type QueryResultRow } from "pg";
import { createHash } from "node:crypto";
import { SCHEMA_SQL } from "./schema";

/** Thrown when DATABASE_URL is missing, so routes can answer with a clear 503. */
export class DbNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set.");
    this.name = "DbNotConfiguredError";
  }
}

const g = globalThis as unknown as {
  __dwpPool?: Pool;
  __dwpSchema?: Promise<void>;
  __dwpSchemaVersion?: string;
};

function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DbNotConfiguredError();
  // pg-connection-string currently treats these legacy values as verify-full.
  // Make that behavior explicit to avoid a compatibility warning before pg 9.
  const connectionString = url.replace(
    /([?&]sslmode=)(?:prefer|require|verify-ca)(?=(&|#|$))/i,
    "$1verify-full",
  );
  if (!g.__dwpPool) {
    g.__dwpPool = new Pool({
      connectionString,
      max: Number(process.env.DB_POOL_MAX) || 3,
      idleTimeoutMillis: 10_000,
      // Neon wakes from "scale to zero" in about a second.
      connectionTimeoutMillis: 15_000,
    });
  }
  return g.__dwpPool;
}

/** Creates the tables once per server instance (idempotent, race-safe). */
function ensureSchema(pool: Pool): Promise<void> {
  const version = createHash("sha256").update(SCHEMA_SQL).digest("hex");
  if (g.__dwpSchemaVersion !== version) {
    g.__dwpSchemaVersion = version;
    g.__dwpSchema = (async () => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock(727401)");
        await client.query(SCHEMA_SQL);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    })().catch((error) => {
      g.__dwpSchemaVersion = undefined; // retry on the next request
      g.__dwpSchema = undefined;
      throw error;
    });
  }
  return g.__dwpSchema!;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  const pool = getPool();
  await ensureSchema(pool);
  return pool.query<T>(text, params);
}

/** Run a group of database changes atomically. */
export async function transaction<T>(
  work: (client: import("pg").PoolClient) => Promise<T>,
): Promise<T> {
  const pool = getPool();
  await ensureSchema(pool);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
