"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/dates";

type Member = { id: string; name: string; emoji: string; color: string };
type Ev = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location: string | null;
  notes: string | null;
  repeat_rule: string | null;
  member_id: string | null;
};

export default function CalendarPage() {
  const [view, setView] = useState<"month" | "agenda">("agenda");
  const [events, setEvents] = useState<Ev[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [cursor, setCursor] = useState(() => new Date());

  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat("en-ZA", { month: "long", year: "numeric", timeZone: "Africa/Johannesburg" }).format(cursor),
    [cursor],
  );

  useEffect(() => {
    void api<{ members: Member[] }>("/api/members").then((r) => setMembers(r.members));
    void api<{ events: Ev[] }>("/api/events").then((r) => setEvents(r.events));
  }, []);

  async function addEvent(form: FormData) {
    const title = String(form.get("title") ?? "").trim();
    const date = String(form.get("date") ?? "");
    const time = String(form.get("time") ?? "");
    const all_day = form.get("all_day") === "on";
    const member_id = String(form.get("member_id") ?? "") || null;
    const repeat_rule = String(form.get("repeat_rule") ?? "") || null;
    if (!title || !date) return;
    const starts_at = all_day
      ? new Date(`${date}T00:00:00+02:00`).toISOString()
      : new Date(`${date}T${time || "09:00"}:00+02:00`).toISOString();
    await api("/api/events", {
      method: "POST",
      json: { title, starts_at, all_day, member_id, repeat_rule, location: form.get("location") || null },
    });
    const refreshed = await api<{ events: Ev[] }>("/api/events");
    setEvents(refreshed.events);
  }

  const memberColor = (id: string | null) => members.find((m) => m.id === id)?.color ?? "#94a3b8";

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${view === "month" ? "bg-brand-600 text-white" : "bg-slate-200"}`}
          onClick={() => setView("month")}
        >
          Month
        </button>
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${view === "agenda" ? "bg-brand-600 text-white" : "bg-slate-200"}`}
          onClick={() => setView("agenda")}
        >
          Agenda
        </button>
      </div>

      {view === "month" ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>‹</button>
            <p className="font-semibold">{monthLabel}</p>
            <button type="button" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>›</button>
          </div>
          <MonthGrid cursor={cursor} events={events} memberColor={memberColor} />
        </div>
      ) : (
        <ul className="space-y-2">
          {events.map((e) => (
            <li key={e.id} className="rounded-xl border border-slate-200 bg-white p-3" style={{ borderLeftWidth: 4, borderLeftColor: memberColor(e.member_id) }}>
              <p className="font-medium">{e.title}</p>
              <p className="text-sm text-slate-500">
                {e.all_day ? formatDate(e.starts_at) : `${formatDate(e.starts_at)} ${formatTime(e.starts_at)}`}
                {e.location ? ` · ${e.location}` : ""}
                {e.repeat_rule ? ` · repeats ${e.repeat_rule}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form action={addEvent} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="font-semibold">New event</p>
        <input name="title" required placeholder="Title" className="w-full rounded-lg border px-3 py-2" />
        <input name="date" type="date" required className="w-full rounded-lg border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input name="all_day" type="checkbox" /> All day
        </label>
        <input name="time" type="time" className="w-full rounded-lg border px-3 py-2" />
        <input name="location" placeholder="Location" className="w-full rounded-lg border px-3 py-2" />
        <select name="member_id" className="w-full rounded-lg border px-3 py-2">
          <option value="">Colour: family</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.emoji} {m.name}
            </option>
          ))}
        </select>
        <select name="repeat_rule" className="w-full rounded-lg border px-3 py-2">
          <option value="">No repeat</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly (e.g. birthday)</option>
        </select>
        <button type="submit" className="w-full rounded-xl bg-brand-600 py-2 font-semibold text-white">
          Add event
        </button>
      </form>
    </div>
  );
}

function MonthGrid({
  cursor,
  events,
  memberColor,
}: {
  cursor: Date;
  events: Ev[];
  memberColor: (id: string | null) => string;
}) {
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const first = new Date(y, m, 1);
  const startPad = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const dayEvents = (d: number) =>
    events.filter((e) => {
      const dt = new Date(e.starts_at);
      return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
    });

  return (
    <div className="grid grid-cols-7 gap-1 text-center text-xs">
      {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
        <div key={`${d}-${idx}`} className="py-1 font-semibold text-slate-400">
          {d}
        </div>
      ))}
      {cells.map((d, i) =>
        d === null ? (
          <div key={`e-${i}`} />
        ) : (
          <div key={d} className="min-h-14 rounded-lg border border-slate-100 bg-white p-1">
            <p className="font-medium">{d}</p>
            {dayEvents(d).slice(0, 2).map((e) => (
              <p key={e.id} className="truncate rounded px-0.5 text-[10px] text-white" style={{ background: memberColor(e.member_id) }}>
                {e.title}
              </p>
            ))}
          </div>
        ),
      )}
    </div>
  );
}