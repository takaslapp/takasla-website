"use client";

import Link from "next/link";
import { useFavorites } from "@/lib/favorites";
import { HeartIcon } from "./FavoriteButton";

/** Başlıktaki kalp: favori sayısını gösterir. */
export default function FavoritesLink() {
  const count = useFavorites()?.length ?? 0;
  return (
    <Link
      href="/favoriler"
      prefetch={false}
      aria-label={count > 0 ? `Favorilerim (${count})` : "Favorilerim"}
      title="Favorilerim"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line hover:border-ink"
    >
      <HeartIcon size={20} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
