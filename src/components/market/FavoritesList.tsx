"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { removeFavorites, useFavorites } from "@/lib/favorites";
import ListingCard, { type CardListing } from "./ListingCard";

/** Tarayıcıdaki favori numaralarının güncel ilan bilgilerini getirir. */
export default function FavoritesList() {
  const favorites = useFavorites();
  const [loaded, setLoaded] = useState<Map<number, CardListing | null>>(new Map());
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const wanted = (favorites ?? []).filter((n) => !loaded.has(n)).join(",");
  useEffect(() => {
    if (!wanted) return;
    const ctrl = new AbortController();
    fetch(`/api/favoriler?no=${wanted}`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d: { items: CardListing[] }) => {
        const found = new Map(d.items.map((l) => [l.listingNo, l]));
        setFailed(false);
        setLoaded((prev) => {
          const next = new Map(prev);
          for (const n of wanted.split(",").map(Number)) next.set(n, found.get(n) ?? null);
          return next;
        });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true);
      });
    return () => ctrl.abort();
  }, [wanted, attempt]);

  if (favorites === null) return <p className="py-14 text-center text-sm text-muted">Favorilerin yükleniyor…</p>;

  if (favorites.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line px-6 py-14 text-center">
        <p className="font-medium">Henüz favori ilanın yok.</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          İlanlardaki kalbe dokun, beğendiklerin burada birikir. Üye olman gerekmez.
        </p>
        <Link href="/ilanlar" className="mt-5 inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black">
          İlanlara göz at
        </Link>
      </div>
    );
  }

  const items = favorites.map((n) => loaded.get(n)).filter((l): l is CardListing => Boolean(l));
  const gone = favorites.filter((n) => loaded.get(n) === null);

  return (
    <>
      {gone.length > 0 && (
        <p className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-3 text-sm">
          <span>Favorilerindeki {gone.length} ilan artık yayında değil.</span>
          <button type="button" onClick={() => removeFavorites(gone)} className="cursor-pointer font-medium text-link underline">
            Listeden çıkar
          </button>
        </p>
      )}
      {failed && (
        <p className="mb-5 rounded-lg bg-surface p-3 text-sm">
          İlanlar yüklenemedi.{" "}
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="cursor-pointer font-medium text-link underline">
            Tekrar dene
          </button>
        </p>
      )}
      {!failed && wanted && <p className="mb-5 text-sm text-muted">Favorilerin yükleniyor…</p>}
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((l) => (
          <li key={l.listingNo} className="flex">
            <ListingCard listing={l} />
          </li>
        ))}
      </ul>
    </>
  );
}
