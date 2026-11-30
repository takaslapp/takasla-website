"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import ListingCard, { type CardListing } from "./ListingCard";

// Sayfa her açıldığında bir kez üretilen rastgele tohum (tüm şeritler aynı ziyaret içinde tutarlı kalır).
let clientSeed = 0;
const getSeed = () => (clientSeed ||= 1 + Math.floor(Math.random() * 2 ** 30));
const subscribe = () => () => {};

function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed;
  const rand = () => {
    // mulberry32
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Props {
  title: string;
  subtitle?: string;
  /** Seçimin yapılacağı ilan havuzu */
  pool: CardListing[];
  count?: number;
  moreHref?: string;
  moreLabel?: string;
  /** Şeritler arasında farklı sıralama için */
  salt?: number;
}

/**
 * Her ziyarette farklı ilanlar gösteren yatay şerit. Sunucu çıktısında havuzun ilk ilanları
 * yer alır (arama motorları için sabit), tarayıcıda karıştırılmış seçim gösterilir.
 */
export default function ShuffledRow({ title, subtitle, pool, count = 12, moreHref, moreLabel = "Tümünü gör", salt = 0 }: Props) {
  const seed = useSyncExternalStore(subscribe, getSeed, () => 0);
  if (pool.length === 0) return null;
  const items = (seed ? shuffled(pool, seed + salt) : pool).slice(0, count);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {moreHref && (
          <Link href={moreHref} className="shrink-0 text-sm text-link underline">
            {moreLabel}
          </Link>
        )}
      </div>
      <ul className="relative flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {items.map((l) => (
          <li key={l.listingNo} className="flex w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[18.5%] xl:w-[15.6%]">
            <ListingCard listing={l} />
          </li>
        ))}
      </ul>
    </section>
  );
}
