import { NextRequest, NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const pool = getPool();
    const result = await pool.query(
      `SELECT progress_json, settings_json, updated_at
       FROM gate_user_state
       WHERE user_id = $1`,
      [session.uid]
    );

    const row = result.rows[0];
    return NextResponse.json({
      state: {
        progress: row?.progress_json ?? null,
        settings: row?.settings_json ?? null,
        updatedAt: row?.updated_at
          ? new Date(row.updated_at).toISOString()
          : null,
      },
    });
  } catch (err) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json(
      { error: "Failed to load saved progress." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const progress =
      body?.progress && typeof body.progress === "object"
        ? body.progress
        : null;
    const settings =
      body?.settings && typeof body.settings === "object"
        ? body.settings
        : {};

    if (!progress) {
      return NextResponse.json(
        { error: "Invalid progress payload." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO gate_user_state (user_id, progress_json, settings_json, updated_at)
       VALUES ($1, $2::jsonb, $3::jsonb, NOW())
       ON CONFLICT (user_id) DO UPDATE
       SET progress_json = EXCLUDED.progress_json,
           settings_json = EXCLUDED.settings_json,
           updated_at = NOW()
       RETURNING updated_at`,
      [session.uid, JSON.stringify(progress), JSON.stringify(settings)]
    );

    return NextResponse.json({
      ok: true,
      updatedAt: result.rows[0]?.updated_at
        ? new Date(result.rows[0].updated_at).toISOString()
        : new Date().toISOString(),
    });
  } catch (err) {
    console.error("PUT /api/progress error:", err);
    return NextResponse.json(
      { error: "Failed to save progress." },
      { status: 500 }
    );
  }
}
