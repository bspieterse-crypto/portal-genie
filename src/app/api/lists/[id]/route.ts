import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id } = await ctx.params;
    const { name } = (await request.json()) as { name?: string };
    const n = name?.trim();
    if (!n) return Response.json({ error: "Name required" }, { status: 400 });
    await sql("update lists set name = $2 where id = $1", [id, n]);
    return Response.json({ ok: true });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id } = await ctx.params;
    await sql("delete from lists where id = $1", [id]);
    return new Response(null, { status: 204 });
  } catch (e) {
    return jsonError(e);
  }
}