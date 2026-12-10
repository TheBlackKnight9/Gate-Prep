import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  hashPassword,
  validatePassword,
  validateUsername,
} from "@/lib/auth";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Add DATABASE_URL in .env.local or Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const uCheck = validateUsername(body?.username);
    if (!uCheck.ok || !uCheck.username || !uCheck.usernameLower) {
      return NextResponse.json({ error: uCheck.error }, { status: 400 });
    }

    const pCheck = validatePassword(body?.password);
    if (!pCheck.ok || !pCheck.password) {
      return NextResponse.json({ error: pCheck.error }, { status: 400 });
    }

    const initialProgress =
      body?.initialState?.progress &&
      typeof body.initialState.progress === "object"
        ? body.initialState.progress
        : {};
    const initialSettings =
      body?.initialState?.settings &&
      typeof body.initialState.settings === "object"
        ? body.initialState.settings
        : {};

    await ensureSchema();
    const pool = getPool();

    const existing = await pool.query(
      `SELECT id FROM gate_users WHERE username_lower = $1`,
      [uCheck.usernameLower]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Username is already taken. Please sign in or pick another." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(pCheck.password);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const userRes = await client.query(
        `INSERT INTO gate_users (username, username_lower, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, username`,
        [uCheck.username, uCheck.usernameLower, passwordHash]
      );
      const user = userRes.rows[0];

      const stateRes = await client.query(
        `INSERT INTO gate_user_state (user_id, progress_json, settings_json)
         VALUES ($1, $2::jsonb, $3::jsonb)
         RETURNING updated_at`,
        [
          user.id,
          JSON.stringify(initialProgress),
          JSON.stringify(initialSettings),
        ]
      );
      await client.query("COMMIT");

      const res = NextResponse.json(
        {
          user: { id: user.id, username: user.username },
          state: {
            progress: initialProgress,
            settings: initialSettings,
            updatedAt: stateRes.rows[0]?.updated_at
              ? new Date(stateRes.rows[0].updated_at).toISOString()
              : new Date().toISOString(),
          },
        },
        { status: 201 }
      );
      attachSessionCookie(res, user.id, user.username);
      return res;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err: unknown) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? (err as { code?: string }).code
        : undefined;
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "Username is already taken." },
        { status: 409 }
      );
    }
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}
