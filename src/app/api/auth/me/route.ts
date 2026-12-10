import { NextResponse } from "next/server";
import { getSessionFromCookies, clearSessionCookie } from "@/lib/auth";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      dbConfigured: false,
      user: null,
      state: null,
    });
  }

  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({
      dbConfigured: true,
      user: null,
      state: null,
    });
  }

  try {
    await ensureSchema();
    const pool = getPool();
    const result = await pool.query(
      `SELECT u.id, u.username, s.progress_json, s.settings_json, s.updated_at
       FROM gate_users u
       LEFT JOIN gate_user_state s ON s.user_id = u.id
       WHERE u.id = $1`,
      [session.uid]
    );

    if (result.rows.length === 0) {
      const res = NextResponse.json({
        dbConfigured: true,
        user: null,
        state: null,
      });
      clearSessionCookie(res);
      return res;
    }

    const row = result.rows[0];
    return NextResponse.json({
      dbConfigured: true,
      user: { id: row.id, username: row.username },
      state: {
        progress: row.progress_json ?? null,
        settings: row.settings_json ?? null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
      },
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { error: "Failed to check session." },
      { status: 500 }
    );
  }
}
