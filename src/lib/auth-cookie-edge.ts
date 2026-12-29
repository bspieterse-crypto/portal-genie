export const FAMILY_AUTH_COOKIE = "family_auth";

async function hmacSha256B64Url(secret: string, body: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return Buffer.from(sig).toString("base64url");
}

export async function verifyFamilyAuthCookieEdge(
  value: string | undefined,
  secret: string,
): Promise<boolean> {
  if (!value || !secret) return false;
  const [body, sig] = value.split(".");
  if (!body || !sig) return false;
  const expected = await hmacSha256B64Url(secret, body);
  if (expected.length !== sig.length) return false;
  let ok = 0;
  for (let i = 0; i < expected.length; i++) ok |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (ok !== 0) return false;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { v: number; exp: number };
    return payload.v === 1 && typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}