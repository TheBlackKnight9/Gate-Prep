import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "gate_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionPayload {
  uid: number;
  u: string;
  exp: number;
}

function getAuthSecret(): string {
  const explicit = process.env.AUTH_SECRET?.trim();
  if (explicit) return explicit;
  const dbSeed = process.env.DATABASE_URL?.trim() || "gate-cs-local-dev-key";
  return crypto
    .createHash("sha256")
    .update(`gate-cs-session-secret::${dbSeed}`)
    .digest("hex");
}

export function validateUsername(raw: unknown): {
  ok: boolean;
  username?: string;
  usernameLower?: string;
  error?: string;
} {
  if (typeof raw !== "string") {
    return { ok: false, error: "Username is required." };
  }
  const username = raw.trim();
  if (username.length < 3 || username.length > 32) {
    return {
      ok: false,
      error: "Username must be between 3 and 32 characters.",
    };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
    return {
      ok: false,
      error: "Username can only contain letters, numbers, '.', '_', or '-'.",
    };
  }
  return {
    ok: true,
    username,
    usernameLower: username.toLowerCase(),
  };
}

export function validatePassword(raw: unknown): {
  ok: boolean;
  password?: string;
  error?: string;
} {
  if (typeof raw !== "string") {
    return { ok: false, error: "Password is required." };
  }
  if (raw.length < 6 || raw.length > 128) {
    return {
      ok: false,
      error: "Password must be at least 6 characters.",
    };
  }
  return { ok: true, password: raw };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function createSessionToken(userId: number, username: string): string {
  const payload: SessionPayload = {
    uid: userId,
    u: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (
      typeof payload.uid !== "number" ||
      typeof payload.u !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getSessionFromCookies(): SessionPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function attachSessionCookie(
  res: NextResponse,
  userId: number,
  username: string
): void {
  const token = createSessionToken(userId, username);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}
