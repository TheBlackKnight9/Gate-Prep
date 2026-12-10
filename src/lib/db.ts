import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __gatePgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __gateSchemaPromise: Promise<void> | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalThis.__gatePgPool) {
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    globalThis.__gatePgPool = new Pool({
      connectionString,
      max: 5,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }

  return globalThis.__gatePgPool;
}

export async function ensureSchema(): Promise<void> {
  if (!globalThis.__gateSchemaPromise) {
    const pool = getPool();
    globalThis.__gateSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS gate_users (
          id SERIAL PRIMARY KEY,
          username TEXT NOT NULL,
          username_lower TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS gate_user_state (
          user_id INTEGER PRIMARY KEY REFERENCES gate_users(id) ON DELETE CASCADE,
          progress_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          settings_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      globalThis.__gateSchemaPromise = undefined;
      throw err;
    });
  }

  return globalThis.__gateSchemaPromise;
}
