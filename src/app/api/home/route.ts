import { type NextRequest } from "next/server";
import { jsonError, requireFamilyAuthed } from "@/lib/api-server";
import { sql } from "@/lib/db";
import { todayInTz } from "@/lib/dates";

export async function GET(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const member = request.nextUrl.searchParams.get("member");
    const today = todayInTz();
    const events = await sql(
      `select e.*, m.name as member_name, m.color as member_color, m.emoji as member_emoji
       from calendar_events e
       left join family_members m on m.id = e.member_id
       where e.starts_at >= (timezone('Africa/Johannesburg', now()) - interval '1 day')
       order by e.starts_at
       limit 20`,
    );
    const chores = member
      ? await sql(
          `select c.*, m.name as assignee_name, m.emoji as assignee_emoji
           from chores c
           left join family_members m on m.id = c.assigned_member_id
           where c.assigned_member_id = $1 and c.done = false
           order by c.due_date nulls last
           limit 10`,
          [member],
        )
      : [];
    const posts = await sql(
      `select p.id, p.body, p.created_at, m.name as member_name, m.emoji as member_emoji
       from wall_posts p
       join family_members m on m.id = p.member_id
       order by p.created_at desc
       limit 5`,
    );
  return Response.json({ today, events, chores, posts });
  } catch (e) {
    return jsonError(e);
  }
}