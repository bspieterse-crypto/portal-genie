import { NextResponse, type NextRequest } from "next/server";
import { FAMILY_AUTH_COOKIE, verifyFamilyAuthCookieEdge } from "@/lib/auth-cookie-edge";

const PUBLIC_PATHS = [
  "/unlock",
  "/manifest.webmanifest",
  "/sw.js",
  "/icons",
  "/apple-touch-icon.png",
];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.match(/\.(ico|png|svg|jpg|webp)$/)) return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const secret = process.env.FAMILY_ACCESS_PASSWORD?.trim();
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  const devBypass = !published && !secret;

  if (devBypass) return NextResponse.next();

  const cookie = request.cookies.get(FAMILY_AUTH_COOKIE)?.value;
  const authed = secret ? await verifyFamilyAuthCookieEdge(cookie, secret) : false;

  if (pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  if (!authed) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/unlock";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};