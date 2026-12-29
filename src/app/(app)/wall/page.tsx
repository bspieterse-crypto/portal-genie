"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { getSelectedMemberId } from "@/lib/member-storage";

type Post = {
  id: string;
  body: string;
  created_at: string;
  member_name: string;
  member_emoji: string;
  images: { id: string }[];
  comments: { id: string; body: string; member_name: string; member_emoji: string }[];
  reactions: { emoji: string; member_name: string; member_id: string }[];
};

const REACTIONS = ["❤️", "👍", "😂", "🎉", "😮"];

export default function WallPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    void api<{ posts: Post[] }>("/api/wall").then((r) => setPosts(r.posts));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() && !photos?.length) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.set("body", text);
      if (photos) for (const f of Array.from(photos)) fd.append("photos", f);
      await fetch("/api/wall", { method: "POST", body: fd, headers: { "X-Family-Member-Id": getSelectedMemberId() ?? "" } });
      setText("");
      setPhotos(null);
      load();
    } finally {
      setLoading(false);
    }
  }

  async function addComment(postId: string, body: string) {
    await api(`/api/wall/${postId}/comments`, { method: "POST", json: { body } });
    load();
  }

  async function toggleReaction(postId: string, emoji: string) {
    const me = getSelectedMemberId();
    const post = posts.find((p) => p.id === postId);
    const mine = post?.reactions.find((r) => r.member_id === me);
    if (mine?.emoji === emoji) {
      await api(`/api/wall/${postId}/reactions`, { method: "DELETE" });
    } else {
      await api(`/api/wall/${postId}/reactions`, { method: "POST", json: { emoji } });
    }
    load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share with the family…"
          rows={3}
          className="w-full resize-none rounded-xl border border-slate-200 p-3 text-base"
        />
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setPhotos(e.target.files)}
          className="text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand-600 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          Post
        </button>
      </form>

      <ul className="space-y-4 pb-4">
        {posts.map((p) => (
          <li key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">
              {p.member_emoji} {p.member_name} · {formatDate(p.created_at)}
            </p>
            {p.body ? <p className="mt-2 whitespace-pre-wrap">{p.body}</p> : null}
            {p.images.length > 0 ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {p.images.map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={img.id} src={`/api/media/${img.id}`} alt="" className="rounded-lg object-cover" />
                ))}
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-1">
              {REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => toggleReaction(p.id, emoji)}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-sm"
                >
                  {emoji}
                </button>
              ))}
            </div>
            {p.reactions.length > 0 ? (
              <p className="mt-1 text-xs text-slate-500">
                {p.reactions.map((r) => `${r.emoji} ${r.member_name}`).join(" · ")}
              </p>
            ) : null}
            <CommentBox onSubmit={(body) => addComment(p.id, body)} />
            {p.comments.map((c) => (
              <p key={c.id} className="mt-2 text-sm text-slate-700">
                <span className="font-medium">
                  {c.member_emoji} {c.member_name}:
                </span>{" "}
                {c.body}
              </p>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CommentBox({ onSubmit }: { onSubmit: (body: string) => void }) {
  const [v, setV] = useState("");
  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) return;
        onSubmit(v.trim());
        setV("");
      }}
    >
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="Comment…"
        className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-sm"
      />
      <button type="submit" className="text-sm font-medium text-brand-600">
        Send
      </button>
    </form>
  );
}