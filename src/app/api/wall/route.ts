import { type NextRequest } from "next/server";
import sharp from "sharp";
import { jsonError, requireFamilyAuthed, requireMemberId } from "@/lib/api-server";
import { sql } from "@/lib/db";

const MAX_BYTES = 3 * 1024 * 1024;

export async function GET() {
  try {
    await requireFamilyAuthed();
    const posts = await sql<{
      id: string;
      body: string;
      created_at: string;
      member_id: string;
      member_name: string;
      member_emoji: string;
      member_color: string;
    }>(
      `select p.id, p.body, p.created_at, p.member_id,
              m.name as member_name, m.emoji as member_emoji, m.color as member_color
       from wall_posts p
       join family_members m on m.id = p.member_id
       order by p.created_at desc
       limit 100`,
    );
    const ids = posts.map((p) => p.id);
    const images =
      ids.length === 0
        ? []
        : await sql<{ id: string; post_id: string }>(
            `select id, post_id from wall_post_images where post_id = any($1::uuid[])`,
            [ids],
          );
    const comments = await sql<{
      id: string;
      post_id: string;
      body: string;
      created_at: string;
      member_name: string;
      member_emoji: string;
    }>(
      `select c.id, c.post_id, c.body, c.created_at, m.name as member_name, m.emoji as member_emoji
       from wall_comments c
       join family_members m on m.id = c.member_id
       where c.post_id = any($1::uuid[])
       order by c.created_at`,
      [ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]],
    );
    const reactions = await sql<{ post_id: string; emoji: string; member_id: string; member_name: string }>(
      `select r.post_id, r.emoji, r.member_id, m.name as member_name
       from wall_reactions r
       join family_members m on m.id = r.member_id
       where r.post_id = any($1::uuid[])`,
      [ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]],
    );
    return Response.json({
      posts: posts.map((p) => ({
        ...p,
        images: images.filter((i) => i.post_id === p.id).map((i) => ({ id: i.id })),
        comments: comments.filter((c) => c.post_id === p.id),
        reactions: reactions.filter((r) => r.post_id === p.id),
      })),
    });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireFamilyAuthed();
    const memberId = await requireMemberId(request);
    const form = await request.formData();
    const body = String(form.get("body") ?? "").trim();
    const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (!body && files.length === 0) {
      return Response.json({ error: "Add text or a photo" }, { status: 400 });
    }
    const [post] = await sql<{ id: string }>(
      "insert into wall_posts (member_id, body) values ($1, $2) returning id",
      [memberId, body],
    );
    for (const file of files.slice(0, 6)) {
      const buf = Buffer.from(await file.arrayBuffer());
      if (buf.length > MAX_BYTES) {
        return Response.json({ error: "Each photo must be under 3 MB" }, { status: 400 });
      }
      const processed = await sharp(buf)
        .rotate()
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toBuffer();
      const meta = await sharp(processed).metadata();
      await sql(
        `insert into wall_post_images (post_id, content_type, data, width, height)
         values ($1, 'image/jpeg', $2, $3, $4)`,
        [post.id, processed, meta.width ?? null, meta.height ?? null],
      );
    }
    return Response.json({ id: post.id });
  } catch (e) {
    return jsonError(e);
  }
}