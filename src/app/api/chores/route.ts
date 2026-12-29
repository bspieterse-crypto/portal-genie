import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

type Chore = {
  id: string;
  title: string;
  assigned_member_id: string | null;
  due_date: string | null;
  done: boolean;
  done_at: string | null;
  created_by: string | null;
};

export async function GET(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const member = request.nextUrl.searchParams.get("member");
    let rows: Chore[];
    if (member) {
      rows = await sql<Chore>(
        `select * from chores where assigned_member_id = $1 order by done asc, due_date nulls last`,
        [member],
      );
    } else {
      rows = await sql<Chore>("select * from chores order by done asc, due_date nulls last");
    }
    return Response.json({ chores: rows });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const body = (await request.json()) as Partial<Chore>;
    const title = body.title?.trim();
    if (!title) return Response.json({ error: "Title required" }, { status: 400 });
    const [row] = await sql<Chore>(
      `insert into chores (title, assigned_member_id, due_date, created_by)
       values ($1, $2, $3, $4) returning *`,
      [title, body.assigned_member_id ?? null, body.due_date ?? null, memberId],
    );
    return Response.json({ chore: row });
  } catch (e) {
    return jsonError(e);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const body = (await request.json()) as Partial<Chore> & { id?: string };
    if (!body.id) return Response.json({ error: "id required" }, { status: 400 });
    const [row] = await sql<Chore>(
      `update chores set
         title = coalesce($2, title),
         assigned_member_id = $3,
         due_date = $4,
         done = coalesce($5, done),
         done_at = case when $5 = true then now() when $5 = false then null else done_at end
       where id = $1
       returning *`,
      [
        body.id,
        body.title?.trim() ?? null,
        body.assigned_member_id ?? null,
        body.due_date ?? null,
        body.done ?? null,
      ],
    );
    return Response.json({ chore: row });
  } catch (e) {
    return jsonError(e);
  }
}