"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type ListRow = { id: string; name: string };

export default function ListsPage() {
  const [lists, setLists] = useState<ListRow[]>([]);
  const [name, setName] = useState("");

  async function load() {
    const r = await api<{ lists: ListRow[] }>("/api/lists");
    setLists(r.lists);
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await api("/api/lists", { method: "POST", json: { name: name.trim() } });
    setName("");
    load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New list name"
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
        />
        <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white">
          Add
        </button>
      </form>
      <ul className="space-y-2 pb-4">
        {lists.map((l) => (
          <li key={l.id}>
            <Link href={`/lists/${l.id}`} className="block rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}