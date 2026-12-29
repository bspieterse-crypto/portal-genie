import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    await requireFamilyAuthed();
    const lists = await sql<{ id: string; name: string; created_at: string }>(
      "select id, name, created_at from lists order by created_at desc",
    );
    return Response.json({ lists });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const { name } = (await request.json()) as { name?: string };
    const n = name?.trim();
    if (!n) return Response.json({ error: "Name required" }, { status: 400 });
    const [row] = await sql("insert into lists (name, created_by) values ($1, $2) returning id, name, created_at", [
      n,
      memberId,
    ]);
    return Response.json({ list: row });
  } catch (e) {
    return jsonError(e);
  }
}