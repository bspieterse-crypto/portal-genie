import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

type Item = {
  id: string;
  text: string;
  checked: boolean;
  sort_order: number;
};

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id: listId } = await ctx.params;
    const items = await sql<Item>(
      `select id, text, checked, sort_order from list_items
       where list_id = $1
       order by checked asc, sort_order asc, created_at asc`,
      [listId],
    );
    return Response.json({ items });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const { id: listId } = await ctx.params;
    const { text } = (await request.json()) as { text?: string };
    const t = text?.trim();
    if (!t) return Response.json({ error: "Text required" }, { status: 400 });
    const [{ max }] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from list_items where list_id = $1 and checked = false",
      [listId],
    );
    const sort_order = (max ?? -1) + 1;
    const [row] = await sql<Item>(
      `insert into list_items (list_id, text, sort_order, created_by)
       values ($1, $2, $3, $4) returning id, text, checked, sort_order`,
      [listId, t, sort_order, memberId],
    );
    return Response.json({ item: row });
  } catch (e) {
    return jsonError(e);
  }
}

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireFamilyAuthed();
    const { id: listId } = await ctx.params;
    const body = (await request.json()) as {
      id?: string;
      text?: string;
      checked?: boolean;
      sort_order?: number;
      reorder?: { id: string; sort_order: number }[];
    };
    if (body.reorder?.length) {
      for (const r of body.reorder) {
        await sql("update list_items set sort_order = $3 where id = $1 and list_id = $2", [
          r.id,
          listId,
          r.sort_order,
        ]);
      }
      return Response.json({ ok: true });
    }
    if (!body.id) return Response.json({ error: "id required" }, { status: 400 });
    if (body.checked === true) {
      const [{ max }] = await sql<{ max: number | null }>(
        "select max(sort_order) as max from list_items where list_id = $1 and checked = true",
        [listId],
      );
      const sort_order = (max ?? 9999) + 1;
      await sql(
        "update list_items set checked = true, sort_order = $4 where id = $1 and list_id = $2 and text = coalesce($3, text)",
        [body.id, listId, body.text?.trim() ?? null, sort_order],
      );
    } else {
      await sql(
        `update list_items set
           text = coalesce($3, text),
           checked = coalesce($4, checked),
           sort_order = coalesce($5, sort_order)
         where id = $1 and list_id = $2`,
        [body.id, listId, body.text?.trim() ?? null, body.checked ?? null, body.sort_order ?? null],
      );
    }
    return Response.json({ ok: true });
  } catch (e) {
    return jsonError(e);
  }
}