"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Item = { id: string; text: string; checked: boolean; sort_order: number };

export default function ListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");

  const load = useCallback(() => {
    void api<{ items: Item[] }>(`/api/lists/${id}/items`).then((r) => setItems(r.items));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await api(`/api/lists/${id}/items`, { method: "POST", json: { text: text.trim() } });
    setText("");
    load();
  }

  async function toggle(item: Item) {
    await api(`/api/lists/${id}/items`, {
      method: "PATCH",
      json: { id: item.id, checked: !item.checked },
    });
    load();
  }

  async function removeItem(itemId: string) {
    await api(`/api/lists/${id}/items/${itemId}`, { method: "DELETE" });
    load();
  }

  async function move(item: Item, dir: -1 | 1) {
    const open = items.filter((i) => !i.checked);
    const idx = open.findIndex((i) => i.id === item.id);
    const swap = open[idx + dir];
    if (!swap) return;
    await api(`/api/lists/${id}/items`, {
      method: "PATCH",
      json: {
        reorder: [
          { id: item.id, sort_order: swap.sort_order },
          { id: swap.id, sort_order: item.sort_order },
        ],
      },
    });
    load();
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => router.back()} className="text-sm text-brand-600">
        ← Back
      </button>
      <form onSubmit={add} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add item"
          className="flex-1 rounded-xl border px-3 py-2"
        />
        <button type="submit" className="rounded-xl bg-brand-600 px-3 py-2 text-white">
          +
        </button>
      </form>
      <ul className="space-y-2 pb-8">
        {items.map((item) => (
          <li
            key={item.id}
            className={`flex items-center gap-2 rounded-xl border bg-white px-3 py-2 ${item.checked ? "border-slate-100 opacity-60" : "border-slate-200"}`}
          >
            <input type="checkbox" checked={item.checked} onChange={() => toggle(item)} />
            <span className={`flex-1 ${item.checked ? "line-through" : ""}`}>{item.text}</span>
            {!item.checked ? (
              <div className="flex gap-1">
                <button type="button" onClick={() => move(item, -1)} className="text-xs">
                  ↑
                </button>
                <button type="button" onClick={() => move(item, 1)} className="text-xs">
                  ↓
                </button>
              </div>
            ) : null}
            <button type="button" onClick={() => removeItem(item.id)} className="text-xs text-red-500">
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}