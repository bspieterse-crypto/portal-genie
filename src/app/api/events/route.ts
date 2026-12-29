import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

type EventRow = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location: string | null;
  notes: string | null;
  repeat_rule: string | null;
  member_id: string | null;
  member_ids: string[];
  created_by: string | null;
};

export async function GET(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const from = request.nextUrl.searchParams.get("from");
    const to = request.nextUrl.searchParams.get("to");
    let rows: EventRow[];
    if (from && to) {
      rows = await sql<EventRow>(
        `select * from calendar_events
         where starts_at >= $1::timestamptz and starts_at < $2::timestamptz
         order by starts_at`,
        [from, to],
      );
    } else {
      rows = await sql<EventRow>("select * from calendar_events order by starts_at limit 500");
    }
    return Response.json({ events: rows });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const body = (await request.json()) as Partial<EventRow>;
    const title = body.title?.trim();
    if (!title || !body.starts_at) {
      return Response.json({ error: "Title and start required" }, { status: 400 });
    }
    const [row] = await sql<EventRow>(
      `insert into calendar_events (
         title, starts_at, ends_at, all_day, location, notes, repeat_rule, member_id, member_ids, created_by
       ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9::uuid[], $10)
       returning *`,
      [
        title,
        body.starts_at,
        body.ends_at ?? null,
        body.all_day ?? false,
        body.location?.trim() || null,
        body.notes?.trim() || null,
        body.repeat_rule || null,
        body.member_id ?? null,
        body.member_ids ?? [],
        memberId,
      ],
    );
    return Response.json({ event: row });
  } catch (e) {
    return jsonError(e);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const body = (await request.json()) as Partial<EventRow> & { id?: string };
    if (!body.id) return Response.json({ error: "id required" }, { status: 400 });
    const [row] = await sql<EventRow>(
      `update calendar_events set
         title = coalesce($2, title),
         starts_at = coalesce($3, starts_at),
         ends_at = $4,
         all_day = coalesce($5, all_day),
         location = $6,
         notes = $7,
         repeat_rule = $8,
         member_id = $9,
         member_ids = coalesce($10::uuid[], member_ids)
       where id = $1
       returning *`,
      [
        body.id,
        body.title?.trim() ?? null,
        body.starts_at ?? null,
        body.ends_at ?? null,
        body.all_day ?? null,
        body.location?.trim() ?? null,
        body.notes?.trim() ?? null,
        body.repeat_rule ?? null,
        body.member_id ?? null,
        body.member_ids ?? null,
      ],
    );
    return Response.json({ event: row });
  } catch (e) {
    return jsonError(e);
  }
}