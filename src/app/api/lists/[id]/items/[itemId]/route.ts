import { jsonError, requireFamilyAuthed } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string; itemId: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id: listId, itemId } = await ctx.params;
    await sql("delete from list_items where id = $1 and list_id = $2", [itemId, listId]);
    return new Response(null, { status: 204 });
  } catch (e) {
    return jsonError(e);
  }
}