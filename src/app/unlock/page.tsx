"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";

export default function UnlockPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/api/auth/unlock", { method: "POST", json: { password } });
      const next = params.get("next") || "/";
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unlock");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50 to-white px-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-center text-4xl" aria-hidden>
          🏡
        </p>
        <h1 className="mt-2 text-center text-xl font-semibold text-slate-900">Pieterse Family Hub</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Enter the shared family password</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Family password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-base"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-slate-500"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? "🙈" : "👁"}
            </button>
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 py-3 text-base font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Unlocking…" : "Unlock"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-slate-400">
          Install this app from your browser menu for quick access on iPhone and Android.
        </p>
      </div>
    </div>
  );
}