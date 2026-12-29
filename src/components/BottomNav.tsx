"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/wall", label: "Wall", icon: "📣" },
  { href: "/calendar", label: "Calendar", icon: "📅" },
  { href: "/lists", label: "Lists", icon: "✅" },
  { href: "/chores", label: "Chores", icon: "🧹" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {links.map((l) => {
          const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium ${
                active ? "text-brand-700" : "text-slate-500"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden>
                {l.icon}
              </span>
              <span className="truncate">{l.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}