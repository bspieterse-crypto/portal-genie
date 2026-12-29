import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const { id: postId } = await ctx.params;
    const { body } = (await request.json()) as { body?: string };
    const text = body?.trim();
    if (!text) return Response.json({ error: "Comment required" }, { status: 400 });
    await sql(
      "insert into wall_comments (post_id, member_id, body) values ($1, $2, $3)",
      [postId, memberId, text],
    );
    return Response.json({ ok: true });
  } catch (e) {
    return jsonError(e);
  }
}