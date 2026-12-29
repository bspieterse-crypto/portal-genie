import { cookies } from "next/headers";
import { type NextRequest } from "next/server";
import {
  FAMILY_AUTH_COOKIE,
  localDevBypass,
  verifyFamilyAuthCookie,
} from "@/lib/auth-cookie";
import { getFamilyAccessPassword } from "@/server/access-password";
import { sql } from "@/lib/db";

export async function isFamilyAuthed(): Promise<boolean> {
  if (localDevBypass()) return true;
  const secret = getFamilyAccessPassword();
  if (!secret) return false;
  const jar = await cookies();
  return verifyFamilyAuthCookie(jar.get(FAMILY_AUTH_COOKIE)?.value, secret);
}

export async function requireFamilyAuthed(): Promise<void> {
  if (!(await isFamilyAuthed())) {
    throw new ApiError("Unauthorized", 401);
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function requireMemberId(request: NextRequest): Promise<string> {
  const id = request.headers.get("x-family-member-id")?.trim();
  if (!id) throw new ApiError("Choose who you are in Settings first", 400);
  const rows = await sql<{ id: string }>("select id from family_members where id = $1", [id]);
  if (!rows[0]) throw new ApiError("Unknown family member", 400);
  return id;
}

export function jsonError(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return Response.json({ error: "Server error" }, { status: 500 });
}