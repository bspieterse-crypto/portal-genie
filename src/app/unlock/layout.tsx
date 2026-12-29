import { Suspense } from "react";

function UnlockFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center text-slate-500">Loading…</div>
  );
}

export default function UnlockLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<UnlockFallback />}>{children}</Suspense>;
}