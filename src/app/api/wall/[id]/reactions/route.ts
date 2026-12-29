import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const { id: postId } = await ctx.params;
    const { emoji } = (await request.json()) as { emoji?: string };
    const e = emoji?.trim();
    if (!e) return Response.json({ error: "emoji required" }, { status: 400 });
    await sql(
      `insert into wall_reactions (post_id, member_id, emoji) values ($1, $2, $3)
       on conflict (post_id, member_id) do update set emoji = excluded.emoji`,
      [postId, memberId, e],
    );
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const { id: postId } = await ctx.params;
    await sql("delete from wall_reactions where post_id = $1 and member_id = $2", [postId, memberId]);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}