"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { getSelectedMemberId, setSelectedMemberId } from "@/lib/member-storage";

type Member = { id: string; name: string; emoji: string; color: string };

const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#14b8a6", "#8b5cf6", "#ef4444"];
const EMOJIS = ["👤", "👩", "👨", "👧", "👦", "🧑", "💜", "⭐"];

export default function SettingsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("👤");
  const [color, setColor] = useState(COLORS[0]);
  const selected = getSelectedMemberId();

  async function load() {
    const r = await api<{ members: Member[] }>("/api/members");
    setMembers(r.members);
  }

  useEffect(() => {
    void load();
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await api("/api/members", { method: "POST", json: { name: name.trim(), emoji, color } });
    setName("");
    await load();
    if (params.get("onboard") === "1") {
      const refreshed = await api<{ members: Member[] }>("/api/members");
      if (refreshed.members[0]) {
        setSelectedMemberId(refreshed.members[0].id);
        router.replace("/");
      }
    }
  }

  function pick(id: string) {
    setSelectedMemberId(id);
    router.replace("/");
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setSelectedMemberId(null);
    router.replace("/unlock");
  }

  return (
    <div className="space-y-6 pb-8">
      {params.get("onboard") === "1" ? (
        <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-900">
          Welcome! Add each family member below so posts and chores show who did what.
        </div>
      ) : null}
      {params.get("pick") === "1" ? (
        <p className="text-sm text-slate-600">Tap your name so the app knows who you are on this device.</p>
      ) : null}
      <section>
        <h2 className="text-sm font-semibold uppercase text-slate-500">Who&apos;s using this device?</h2>
        <ul className="mt-2 space-y-2">
          {members.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => pick(m.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left ${
                  selected === m.id ? "border-brand-600 bg-brand-50" : "border-slate-200 bg-white"
                }`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="font-medium">{m.name}</span>
                <span className="ml-auto h-4 w-4 rounded-full" style={{ background: m.color }} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border bg-white p-4">
        <h2 className="font-semibold">Add / edit member</h2>
        <form onSubmit={addMember} className="mt-3 space-y-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full rounded-lg border px-3 py-2"
          />
          <div className="flex flex-wrap gap-1">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                className={`rounded-lg px-2 py-1 ${emoji === e ? "bg-brand-100" : "bg-slate-100"}`}
                onClick={() => setEmoji(e)}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`h-8 w-8 rounded-full border-2 ${color === c ? "border-slate-900" : "border-transparent"}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <button type="submit" className="w-full rounded-xl bg-brand-600 py-2 text-white">
            Save member
          </button>
        </form>
      </section>

      <Link href="/photos" className="block text-center text-sm font-medium text-brand-600">
        Photo album (wall photos)
      </Link>

      <button type="button" onClick={logout} className="w-full rounded-xl border border-red-200 py-2 text-red-600">
        Lock app on this device
      </button>
    </div>
  );
}