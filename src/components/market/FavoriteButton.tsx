"use client";

import { toggleFavorite, useFavorites } from "@/lib/favorites";

export function HeartIcon({ filled = false, size = 18 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#d92d20" : "none"} stroke={filled ? "#d92d20" : "currentColor"} strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5s-8-4.9-8-10.9A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8 3c0 6-8 10.9-8 10.9z" />
    </svg>
  );
}

interface Props {
  listingNo: number;
  title: string;
  /** Yazılı düğme (ilan sayfası) ya da yalnızca simge (kart) */
  withLabel?: boolean;
  className?: string;
}

export default function FavoriteButton({ listingNo, title, withLabel = false, className = "" }: Props) {
  const active = useFavorites()?.includes(listingNo) ?? false;
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(listingNo)}
      aria-pressed={active}
      aria-label={`${title}: ${active ? "favorilerden çıkar" : "favorilere ekle"}`}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 ${className}`}
    >
      <HeartIcon filled={active} />
      {withLabel && <span>{active ? "Favorilerde" : "Favoriye ekle"}</span>}
    </button>
  );
}
