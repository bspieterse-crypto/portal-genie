import { createHmac, timingSafeEqual } from "node:crypto";

export const FAMILY_AUTH_COOKIE = "family_auth";
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 400; // ~400 days

type Payload = { v: 1; exp: number };

function sign(secret: string, payload: Payload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function createFamilyAuthCookieValue(secret: string): { value: string; maxAge: number } {
  const exp = Date.now() + COOKIE_MAX_AGE_SEC * 1000;
  const value = sign(secret, { v: 1, exp });
  return { value, maxAge: COOKIE_MAX_AGE_SEC };
}

export function verifyFamilyAuthCookie(value: string | undefined, secret: string): boolean {
  if (!value || !secret) return false;
  const [body, sig] = value.split(".");
  if (!body || !sig) return false;
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    if (!timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Payload;
    if (payload.v !== 1 || typeof payload.exp !== "number") return false;
    return payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function authCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** Local dev when no secret is bound yet */
export function localDevBypass(): boolean {
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  return !published && !process.env.FAMILY_ACCESS_PASSWORD?.trim();
}