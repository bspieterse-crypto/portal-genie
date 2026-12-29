"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";

type Member = { id: string; name: string; emoji: string };
type Chore = {
  id: string;
  title: string;
  assigned_member_id: string | null;
  due_date: string | null;
  done: boolean;
};

export default function ChoresPage() {
  const [chores, setChores] = useState<Chore[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  async function load() {
    const [c, m] = await Promise.all([
      api<{ chores: Chore[] }>("/api/chores"),
      api<{ members: Member[] }>("/api/members"),
    ]);
    setChores(c.chores);
    setMembers(m.members);
  }

  useEffect(() => {
    void load();
  }, []);

  async function add(form: FormData) {
    const title = String(form.get("title") ?? "").trim();
    const assigned_member_id = String(form.get("member") ?? "") || null;
    const due_date = String(form.get("due") ?? "") || null;
    if (!title) return;
    await api("/api/chores", { method: "POST", json: { title, assigned_member_id, due_date } });
    load();
  }

  async function toggle(chore: Chore) {
    await api("/api/chores", { method: "PATCH", json: { id: chore.id, done: !chore.done } });
    load();
  }

  return (
    <div className="space-y-4">
      <form action={add} className="space-y-2 rounded-2xl border bg-white p-4">
        <input name="title" required placeholder="Chore title" className="w-full rounded-lg border px-3 py-2" />
        <select name="member" className="w-full rounded-lg border px-3 py-2">
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.emoji} {m.name}
            </option>
          ))}
        </select>
        <input name="due" type="date" className="w-full rounded-lg border px-3 py-2" />
        <button type="submit" className="w-full rounded-xl bg-brand-600 py-2 font-semibold text-white">
          Add chore
        </button>
      </form>
      <ul className="space-y-2 pb-4">
        {chores.map((c) => {
          const who = members.find((m) => m.id === c.assigned_member_id);
          return (
            <li key={c.id} className="flex items-start gap-2 rounded-xl border bg-white p-3">
              <input type="checkbox" checked={c.done} onChange={() => toggle(c)} />
              <div className="flex-1">
                <p className={c.done ? "line-through opacity-60" : "font-medium"}>{c.title}</p>
                <p className="text-xs text-slate-500">
                  {who ? `${who.emoji} ${who.name}` : "Anyone"}
                  {c.due_date ? ` · due ${formatDate(c.due_date)}` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}