import { NextResponse } from "next/server";
import {
  authCookieOptions,
  createFamilyAuthCookieValue,
  FAMILY_AUTH_COOKIE,
  localDevBypass,
} from "@/lib/auth-cookie";
import { getFamilyAccessPassword } from "@/server/access-password";

export async function POST(request: Request) {
  if (localDevBypass()) {
    return NextResponse.json({ ok: true, dev: true });
  }
  const secret = getFamilyAccessPassword();
  if (!secret) {
    return NextResponse.json(
      { error: "Family password not configured yet. Publish the app to generate it." },
      { status: 503 },
    );
  }
  const body = (await request.json()) as { password?: string };
  const password = body.password?.trim() ?? "";
  if (password !== secret) {
    return NextResponse.json({ error: "Wrong family password" }, { status: 401 });
  }
  const { value, maxAge } = createFamilyAuthCookieValue(secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(FAMILY_AUTH_COOKIE, value, authCookieOptions(maxAge));
  return res;
}