import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  validatePassword,
  validateUsername,
  verifyPassword,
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
    if (!uCheck.ok || !uCheck.usernameLower) {
      return NextResponse.json({ error: uCheck.error }, { status: 400 });
    }

    const pCheck = validatePassword(body?.password);
    if (!pCheck.ok || !pCheck.password) {
      return NextResponse.json({ error: pCheck.error }, { status: 400 });
    }

    await ensureSchema();
    const pool = getPool();

    const result = await pool.query(
      `SELECT u.id, u.username, u.password_hash, s.progress_json, s.settings_json, s.updated_at
       FROM gate_users u
       LEFT JOIN gate_user_state s ON s.user_id = u.id
       WHERE u.username_lower = $1`,
      [uCheck.usernameLower]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const row = result.rows[0];
    if (!verifyPassword(pCheck.password, row.password_hash)) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      user: { id: row.id, username: row.username },
      state: {
        progress: row.progress_json ?? null,
        settings: row.settings_json ?? null,
        updatedAt: row.updated_at
          ? new Date(row.updated_at).toISOString()
          : null,
      },
    });
    attachSessionCookie(res, row.id, row.username);
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Failed to sign in." },
      { status: 500 }
    );
  }
}
