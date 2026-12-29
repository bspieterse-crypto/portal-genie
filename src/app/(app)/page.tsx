"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/dates";
import { getSelectedMemberId } from "@/lib/member-storage";

type HomeData = {
  today: string;
  events: {
    id: string;
    title: string;
    starts_at: string;
    all_day: boolean;
    location: string | null;
    member_emoji?: string;
  }[];
  chores: { id: string; title: string; due_date: string | null; assignee_emoji?: string }[];
  posts: { id: string; body: string; created_at: string; member_name: string; member_emoji: string }[];
};

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);

  useEffect(() => {
    const member = getSelectedMemberId();
    void api<HomeData>(`/api/home?member=${member ?? ""}`).then(setData);
  }, []);

  if (!data) return <p className="text-slate-500">Loading home…</p>;

  const upcoming = data.events.slice(0, 6);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Today</h2>
        <p className="text-2xl font-bold text-slate-900">{formatDate(data.today)}</p>
      </section>

      <section className="space-y-2">
        <SectionHeader title="Upcoming" href="/calendar" />
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">No upcoming events. Add one in Calendar.</p>
        ) : (
          <ul className="space-y-2">
            {upcoming.map((e) => (
              <li key={e.id} className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="font-medium">
                  {e.member_emoji ? `${e.member_emoji} ` : ""}
                  {e.title}
                </p>
                <p className="text-sm text-slate-500">
                  {e.all_day ? "All day" : formatTime(e.starts_at)} · {formatDate(e.starts_at)}
                  {e.location ? ` · ${e.location}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <SectionHeader title="Your chores" href="/chores" />
        {data.chores.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing assigned to you right now.</p>
        ) : (
          <ul className="space-y-2">
            {data.chores.map((c) => (
              <li key={c.id} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
                <span>{c.assignee_emoji ?? "🧹"}</span>
                <div>
                  <p className="font-medium">{c.title}</p>
                  {c.due_date ? <p className="text-xs text-slate-500">Due {formatDate(c.due_date)}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <SectionHeader title="Latest on the wall" href="/wall" />
        <ul className="space-y-2">
          {data.posts.map((p) => (
            <li key={p.id} className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">
                {p.member_emoji} {p.member_name} · {formatDate(p.created_at)}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{p.body || "(photo post)"}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      <Link href={href} className="text-sm font-medium text-brand-600">
        See all
      </Link>
    </div>
  );
}