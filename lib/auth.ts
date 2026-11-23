import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ikms_session";
const SESSION_DURATION = 60 * 60 * 24 * 7;

export type UserRole = "admin" | "petugas" | "pelanggan";
export type Session = {
  user: { id: string; email: string; displayName: string };
  role: UserRole;
  sessionId: string;
};

type TokenPayload = { sub: string; sid: string; exp: number };

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error("JWT_SECRET harus diatur dengan minimal 32 karakter.");
  }
  return value;
}

function signature(input: string) {
  return createHmac("sha256", secret()).update(input).digest("base64url");
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, received] = parts;
  const expected = signature(`${header}.${payload}`);
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  if (
    expectedBytes.length !== receivedBytes.length ||
    !timingSafeEqual(expectedBytes, receivedBytes)
  ) {
    return null;
  }
  try {
    const parsedHeader = JSON.parse(Buffer.from(header, "base64url").toString("utf8"));
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenPayload;
    if (
      parsedHeader.alg !== "HS256" ||
      typeof parsed.sub !== "string" ||
      typeof parsed.sid !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function makeToken(sessionId: string, expiresAt: number) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub: "admin", sid: sessionId, exp: expiresAt }),
  ).toString("base64url");
  const content = `${header}.${payload}`;
  return `${content}.${signature(content)}`;
}

export async function createSession() {
  const sessionId = randomUUID();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, makeToken(sessionId, expiresAt), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function getSessionRole(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || payload.sub !== "admin") return null;
  return {
    user: { id: "admin", email: "admin", displayName: "Administrator" },
    role: "admin" as const,
    sessionId: payload.sid,
  };
}

export async function revokeSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
