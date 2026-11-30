"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ListingCard, { type CardListing } from "./ListingCard";
import { nearestProvinces, PROVINCE_CENTERS } from "@/lib/geo";
import { slugify } from "@/lib/taxonomy";

type State =
  | { kind: "idle" }
  | { kind: "locating" }
  | { kind: "loading"; city: string }
  | { kind: "denied" }
  | { kind: "error" }
  | { kind: "done"; city: string; citySlug: string; items: CardListing[]; usedCities: string[] };

const PERMISSION_KEY = "takasla_konum_izni";
/** Son bulunan il: bir sonraki ziyarette konum sormadan doğrudan kullanılır. */
const CITY_KEY = "takasla_konum_sehir";
const CITY_TTL = 30 * 24 * 60 * 60 * 1000;

function readCachedCity(): string | null {
  try {
    const raw = localStorage.getItem(CITY_KEY);
    if (!raw) return null;
    const { name, ts } = JSON.parse(raw) as { name?: string; ts?: number };
    if (!name || !ts || Date.now() - ts > CITY_TTL || !PROVINCE_CENTERS[name]) return null;
    return name;
  } catch {
    return null;
  }
}

function saveCity(name: string) {
  try {
    localStorage.setItem(CITY_KEY, JSON.stringify({ name, ts: Date.now() }));
    localStorage.setItem(PERMISSION_KEY, "1");
  } catch {}
}

async function fetchCity(name: string): Promise<CardListing[]> {
  try {
    const res = await fetch(`/api/ilanlar?sehir=${slugify(name)}&limit=12`);
    if (!res.ok) return [];
    const data: { items: CardListing[] } = await res.json();
    return data.items;
  } catch {
    return [];
  }
}

/**
 * Yakınındaki ilanlar. İlk seferde konum izni istenir; bulunan il cihazda saklanır ve
 * sonraki ziyaretlerde konum sorulmadan anında kullanılır. Koordinatlar sunucuya gitmez.
 */
export default function NearbyListings() {
  const [state, setState] = useState<State>({ kind: "idle" });

  /** Verilen ilden başlayarak yakın illerin ilanlarını paralel çeker. */
  const loadFrom = useCallback(async (city: string) => {
    setState({ kind: "loading", city });
    const [lat, lon] = PROVINCE_CENTERS[city];
    const near = nearestProvinces(lat, lon, 5).filter((p, i) => i === 0 || p.km < 250);
    const results = await Promise.all(near.map((p) => fetchCity(p.name)));
    const used = near.filter((_, i) => results[i].length > 0).map((p) => p.name);
    setState({
      kind: "done",
      city,
      citySlug: slugify(city),
      items: results.flat().slice(0, 12),
      usedCities: used,
    });
  }, []);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return setState({ kind: "error" });
    setState({ kind: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const [nearest] = nearestProvinces(pos.coords.latitude, pos.coords.longitude, 1);
        if (!nearest) return setState({ kind: "error" });
        saveCity(nearest.name);
        void loadFrom(nearest.name);
      },
      (err) => setState({ kind: err.code === err.PERMISSION_DENIED ? "denied" : "error" }),
      // Düşük doğruluk + önbellekteki konum: il bulmak için yeterli ve çok daha hızlı.
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 24 * 60 * 60 * 1000 }
    );
  }, [loadFrom]);

  useEffect(() => {
    const cached = readCachedCity();
    if (cached) {
      // Konum sormadan, hatırlanan ilden yükle.
      const t = setTimeout(() => void loadFrom(cached), 0);
      return () => clearTimeout(t);
    }
    let cancelled = false;
    (async () => {
      try {
        const perm = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
        if (!cancelled && perm?.state === "granted") locate();
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [loadFrom, locate]);

  const placeholder = (text: string) => <p className="rounded-xl bg-surface p-4 text-sm text-muted">{text}</p>;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Yakınındaki ilanlar</h2>
          {state.kind === "done" && (
            <p className="text-sm text-muted">
              {state.usedCities.length > 0 ? state.usedCities.join(", ") : state.city} çevresindeki takas ilanları
              {" · "}
              <button type="button" onClick={locate} className="underline hover:text-ink">
                Konumu güncelle
              </button>
            </p>
          )}
        </div>
        {state.kind === "done" && (
          <Link href={`/sehir/${state.citySlug}`} className="shrink-0 text-sm text-link underline">
            {state.city} ilanları
          </Link>
        )}
      </div>

      {state.kind === "idle" && (
        <div className="flex flex-col items-start gap-3 rounded-xl bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            Konumunu bir kez paylaş, sana en yakın ildeki ilanları gösterelim. Bir dahaki girişinde tekrar sormayız.
          </p>
          <button
            type="button"
            onClick={locate}
            className="h-10 shrink-0 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black"
          >
            Konumumu kullan
          </button>
        </div>
      )}
      {state.kind === "locating" && placeholder("Konumun alınıyor…")}
      {state.kind === "loading" && (
        <ul className="relative flex gap-3 overflow-hidden pb-2" aria-busy="true" aria-label={`${state.city} ilanları yükleniyor`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="w-[44%] shrink-0 sm:w-[30%] lg:w-[18.5%] xl:w-[15.6%]">
              <div className="aspect-square animate-pulse rounded-xl bg-surface" />
              <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-surface" />
            </li>
          ))}
        </ul>
      )}
      {state.kind === "denied" && (
        <p className="rounded-xl bg-surface p-4 text-sm text-muted">
          Konum izni verilmedi. Üstteki konum menüsünden şehir seçebilir ya da{" "}
          <Link href="/ilanlar" className="text-link underline">
            tüm ilanlara
          </Link>{" "}
          göz atabilirsin.
        </p>
      )}
      {state.kind === "error" && (
        <p className="rounded-xl bg-surface p-4 text-sm text-muted">
          Konum alınamadı.{" "}
          <button type="button" onClick={locate} className="text-link underline">
            Tekrar dene
          </button>
        </p>
      )}
      {state.kind === "done" &&
        (state.items.length > 0 ? (
          <ul className="relative flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
            {state.items.map((l) => (
              <li key={l.listingNo} className="flex w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[18.5%] xl:w-[15.6%]">
                <ListingCard listing={l} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl bg-surface p-4 text-sm text-muted">
            {state.city} ve çevresinde şu an ilan yok.{" "}
            <Link href="/ilanlar" className="text-link underline">
              Tüm ilanlara göz at
            </Link>
          </p>
        ))}
    </section>
  );
}
