import { jsonError, requireFamilyAuthed } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id } = await ctx.params;
    await sql("delete from calendar_events where id = $1", [id]);
    return new Response(null, { status: 204 });
  } catch (e) {
    return jsonError(e);
  }
}