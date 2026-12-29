"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { getSelectedMemberId } from "@/lib/member-storage";
import { api } from "@/lib/api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await api("/api/members");
      } catch {
        return;
      }
      const member = getSelectedMemberId();
      const members = await api<{ members: { id: string }[] }>("/api/members");
      if (cancelled) return;
      if (members.members.length === 0 && pathname !== "/settings") {
        router.replace("/settings?onboard=1");
        setReady(true);
        return;
      }
      if (!member && members.members.length > 0 && pathname !== "/settings") {
        router.replace("/settings?pick=1");
        setReady(true);
        return;
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-nav">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <h1 className="text-lg font-semibold text-brand-700">Pieterse Family Hub</h1>
        <p className="text-xs text-slate-500">Cape Town · SAST</p>
      </header>
      <main className="px-4 py-4">{children}</main>
      <BottomNav />
    </div>
  );
}