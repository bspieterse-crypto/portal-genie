import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed } from "@/lib/api-server";
import { sql } from "@/lib/db";

export type MemberRow = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  sort_order: number;
};

export async function GET() {
  try {
    await requireFamilyAuthed();
    const rows = await sql<MemberRow>(
      "select id, name, emoji, color, sort_order from family_members order by sort_order, name",
    );
    return Response.json({ members: rows });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const body = (await request.json()) as { name?: string; emoji?: string; color?: string };
    const name = body.name?.trim();
    if (!name) return Response.json({ error: "Name required" }, { status: 400 });
    const emoji = body.emoji?.trim() || "👤";
    const color = body.color?.trim() || "#6366f1";
    const [{ max }] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from family_members",
    );
    const sort_order = (max ?? -1) + 1;
    const [row] = await sql<MemberRow>(
      `insert into family_members (name, emoji, color, sort_order)
       values ($1, $2, $3, $4)
       returning id, name, emoji, color, sort_order`,
      [name, emoji, color, sort_order],
    );
    return Response.json({ member: row });
  } catch (e) {
    return jsonError(e);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      emoji?: string;
      color?: string;
      sort_order?: number;
    };
    if (!body.id) return Response.json({ error: "id required" }, { status: 400 });
    const [row] = await sql<MemberRow>(
      `update family_members set
         name = coalesce($2, name),
         emoji = coalesce($3, emoji),
         color = coalesce($4, color),
         sort_order = coalesce($5, sort_order)
       where id = $1
       returning id, name, emoji, color, sort_order`,
      [body.id, body.name?.trim() ?? null, body.emoji?.trim() ?? null, body.color?.trim() ?? null, body.sort_order ?? null],
    );
    if (!row) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ member: row });
  } catch (e) {
    return jsonError(e);
  }
}