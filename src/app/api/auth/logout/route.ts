import { NextResponse } from "next/server";
import { FAMILY_AUTH_COOKIE } from "@/lib/auth-cookie";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(FAMILY_AUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}