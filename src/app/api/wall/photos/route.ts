import { requireFamilyAuthed, jsonError } from "@/lib/api-server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    await requireFamilyAuthed();
    const rows = await sql<{
      id: string;
      post_id: string;
      created_at: string;
      member_name: string;
    }>(
      `select i.id, i.post_id, i.created_at, m.name as member_name
       from wall_post_images i
       join wall_posts p on p.id = i.post_id
       join family_members m on m.id = p.member_id
       order by i.created_at desc
       limit 200`,
    );
    return Response.json({ photos: rows });
  } catch (e) {
    return jsonError(e);
  }
}