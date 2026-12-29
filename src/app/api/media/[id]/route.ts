import { requireFamilyAuthed, jsonError } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id } = await ctx.params;
    const [row] = await sql<{ content_type: string; data: Buffer }>(
      "select content_type, data from wall_post_images where id = $1",
      [id],
    );
    if (!row) return new Response("Not found", { status: 404 });
    const data = row.data instanceof Buffer ? row.data : Buffer.from(row.data as unknown as ArrayBuffer);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": row.content_type,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (e) {
    return jsonError(e);
  }
}