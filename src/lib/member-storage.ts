"use client";

const KEY = "pieterse_family_member_id";

export function getSelectedMemberId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function setSelectedMemberId(id: string | null): void {
  if (typeof window === "undefined") return;
  if (id) localStorage.setItem(KEY, id);
  else localStorage.removeItem(KEY);
}