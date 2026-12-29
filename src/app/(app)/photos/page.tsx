"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";

type Photo = { id: string; member_name: string; created_at: string };

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  useEffect(() => {
    void api<{ photos: Photo[] }>("/api/wall/photos").then((r) => setPhotos(r.photos));
  }, []);

  return (
    <div className="space-y-4">
      <Link href="/settings" className="text-sm text-brand-600">
        ← Settings
      </Link>
      <div className="grid grid-cols-2 gap-2 pb-4">
        {photos.map((p) => (
          <figure key={p.id} className="overflow-hidden rounded-xl border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/media/${p.id}`} alt="" className="aspect-square w-full object-cover" />
            <figcaption className="p-2 text-xs text-slate-500">
              {p.member_name} · {formatDate(p.created_at)}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}