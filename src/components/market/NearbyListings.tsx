"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import ListingCard, { type CardListing } from "./ListingCard";
import { nearestProvinces, PROVINCE_CENTERS } from "@/lib/geo";
import { CITIES, isOpenToAnyOffer, locative, slugify } from "@/lib/taxonomy";

type State =
  | { kind: "idle" }
  | { kind: "locating" }
  | { kind: "loading"; city: string }
  | { kind: "denied" }
  | { kind: "error" }
  | {
      kind: "done";
      city: string;
      citySlug: string;
      /** Yalnızca seçilen ildeki yeni ilanlar */
      local: CardListing[];
      /** İlde ilan azsa yakın illerden tamamlananlar */
      nearby: CardListing[];
      nearbyCities: string[];
      openToAny: CardListing[];
    };

const PERMISSION_KEY = "takasla_konum_izni";
/** Son bulunan/seçilen il: bir sonraki ziyarette konum sormadan doğrudan kullanılır. */
const CITY_KEY = "takasla_konum_sehir";
const CITY_TTL = 30 * 24 * 60 * 60 * 1000;
/** İlde bundan az yeni ilan varsa yakın illerden tamamlanır. */
const MIN_LOCAL = 6;
const ROW = 12;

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

function saveCity(name: string, fromGeo: boolean) {
  try {
    localStorage.setItem(CITY_KEY, JSON.stringify({ name, ts: Date.now() }));
    if (fromGeo) localStorage.setItem(PERMISSION_KEY, "1");
  } catch {}
}

async function fetchCity(name: string, limit: number): Promise<CardListing[]> {
  try {
    const res = await fetch(`/api/ilanlar?sehir=${slugify(name)}&limit=${limit}`);
    if (!res.ok) return [];
    const data: { items: CardListing[] } = await res.json();
    return data.items;
  } catch {
    return [];
  }
}

const SORTED_CITIES = [...CITIES].sort((a, b) => a.localeCompare(b, "tr"));

function CitySelect({
  value,
  onChange,
  counts,
  label,
  className = "",
}: {
  value: string;
  onChange: (city: string) => void;
  counts: Record<string, number>;
  label: string;
  className?: string;
}) {
  const withListings = SORTED_CITIES.filter((c) => counts[c]);
  const rest = SORTED_CITIES.filter((c) => !counts[c]);
  return (
    <label className={`relative inline-flex h-10 shrink-0 items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="h-10 w-full appearance-none rounded-lg border border-line bg-white pl-3 pr-8 text-sm font-medium hover:border-ink focus:border-ink focus:outline-none"
      >
        <option value="">{label}</option>
        {withListings.length > 0 && (
          <optgroup label="İlan olan şehirler">
            {withListings.map((c) => (
              <option key={c} value={c}>
                {c} ({counts[c]})
              </option>
            ))}
          </optgroup>
        )}
        <optgroup label="Diğer şehirler">
          {rest.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </optgroup>
      </select>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="pointer-events-none absolute right-2.5 text-muted">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </label>
  );
}

function Row({ items }: { items: CardListing[] }) {
  return (
    <ul className="relative flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
      {items.map((l) => (
        <li key={l.listingNo} className="flex w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[18.5%] xl:w-[15.6%]">
          <ListingCard listing={l} />
        </li>
      ))}
    </ul>
  );
}

function Header({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-3">{children}</div>}
    </div>
  );
}

/**
 * Seçilen ilin ilanları: "Konya'da yeni ilanlar" ve "Konya'da her teklife açık".
 * İl, konumdan bulunur ya da listeden seçilir; cihazda saklanır ve sonraki ziyaretlerde
 * konum sorulmadan kullanılır. Koordinatlar sunucuya gitmez.
 */
export default function NearbyListings({ cityCounts = {} }: { cityCounts?: Record<string, number> }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  const loadFrom = useCallback(async (city: string) => {
    setState({ kind: "loading", city });
    const local = await fetchCity(city, 48);
    // İki şerit aynı ilanı göstermesin: her teklife açık olanlar kendi şeridinde,
    // yeni ilanlar şeridi geri kalanlardan oluşur. Az sayıdaysa ayrı şerit açılmaz.
    const open = local.filter((l) => isOpenToAnyOffer(l.wantedItem)).slice(0, ROW);
    const openToAny = open.length >= 3 ? open : [];
    const openNos = new Set(openToAny.map((l) => l.listingNo));
    const newest = local.filter((l) => !openNos.has(l.listingNo)).slice(0, ROW);

    let nearby: CardListing[] = [];
    let nearbyCities: string[] = [];
    if (newest.length < MIN_LOCAL) {
      const [lat, lon] = PROVINCE_CENTERS[city];
      const near = nearestProvinces(lat, lon, 5).filter((p) => p.name !== city && p.km < 250);
      const results = await Promise.all(near.map((p) => fetchCity(p.name, ROW)));
      nearbyCities = near.filter((_, i) => results[i].length > 0).map((p) => p.name);
      nearby = results.flat().slice(0, ROW - newest.length);
    }

    setState({
      kind: "done",
      city,
      citySlug: slugify(city),
      local: newest,
      nearby,
      nearbyCities,
      openToAny,
    });
  }, []);

  const pickCity = useCallback(
    (city: string) => {
      saveCity(city, false);
      void loadFrom(city);
    },
    [loadFrom]
  );

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return setState({ kind: "error" });
    setState({ kind: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const [nearest] = nearestProvinces(pos.coords.latitude, pos.coords.longitude, 1);
        if (!nearest) return setState({ kind: "error" });
        saveCity(nearest.name, true);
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

  const box = (children: ReactNode) => <div className="rounded-xl bg-surface p-4 text-sm text-muted">{children}</div>;
  // Telefonda yalnızca iki düğme yan yana durur: ilanlar ilk ekranda görünsün.
  const panel = "flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:rounded-xl sm:bg-surface sm:p-4";
  const chooser = (
    <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
      <button
        type="button"
        onClick={locate}
        className="h-10 flex-1 whitespace-nowrap rounded-lg bg-ink px-3 sm:flex-none sm:px-4 text-sm font-medium text-white hover:bg-black"
      >
        Konumumu kullan
      </button>
      <CitySelect value="" onChange={pickCity} counts={cityCounts} label="Şehir seç" className="min-w-0 flex-1 sm:flex-none" />
    </div>
  );

  if (state.kind === "done") {
    const { city, citySlug, local, nearby, nearbyCities, openToAny } = state;
    const where = locative(city);
    // Burada gösterilen ilanlar sayfanın alt bölümlerinde tekrar görünmesin.
    const shownHere = [...local, ...nearby, ...openToAny].map((l) => l.listingNo);
    const dedupeCss = shownHere.length
      ? `${shownHere.map((no) => `main section:not([data-yerel]) li:has(a[href$="${no}"])`).join(",")}{display:none}`
      : "";
    return (
      <>
        {dedupeCss && <style>{dedupeCss}</style>}
        <section data-yerel className="mx-auto max-w-6xl px-4 pt-8">
          <Header
            title={`${where} yeni ilanlar`}
            subtitle={
              <>
                {local.length + openToAny.length === 0
                  ? `${where} şu an ilan yok`
                  : "Yüz yüze takas için en yakınındaki ilanlar"}
                {nearby.length > 0 && nearbyCities.length > 0 && ` · yakın illerden de eklendi: ${nearbyCities.join(", ")}`}
                {" · "}
                <button type="button" onClick={locate} className="underline hover:text-ink">
                  Konumumu kullan
                </button>
              </>
            }
          >
            <CitySelect value={city} onChange={pickCity} counts={cityCounts} label="Şehri değiştir" />
            <Link href={`/sehir/${citySlug}`} className="hidden text-sm text-link underline sm:inline">
              Tümü
            </Link>
          </Header>
          {local.length + nearby.length > 0 ? (
            <Row items={[...local, ...nearby]} />
          ) : (
            box(
              <>
                {city} ve çevresinde şu an ilan yok.{" "}
                <Link href="/ilanlar" className="text-link underline">
                  Tüm ilanlara göz at
                </Link>
              </>
            )
          )}
        </section>

        {openToAny.length > 0 && (
          <section data-yerel className="mx-auto max-w-6xl px-4 pt-8">
            <Header title={`${where} her teklife açık`} subtitle="Elindeki herhangi bir ürünle teklif verebilirsin" />
            <Row items={openToAny} />
          </section>
        )}
      </>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pt-5 sm:pt-8">
      <Header title="Yakınındaki ilanlar" />
      {state.kind === "idle" && (
        <div className={panel}>
          <p className="hidden text-sm text-muted sm:block">
            Takas yüz yüze yapılır. Şehrini seç ya da konumunu bir kez paylaş, sana o ildeki ilanları gösterelim.
          </p>
          {chooser}
        </div>
      )}
      {state.kind === "locating" && box("Konumun alınıyor…")}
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
      {(state.kind === "denied" || state.kind === "error") && (
        <div className={panel}>
          <p className="text-sm text-muted">
            {state.kind === "denied" ? "Konum izni verilmedi." : "Konum alınamadı."} Listeden şehrini seçebilirsin.
          </p>
          <CitySelect value="" onChange={pickCity} counts={cityCounts} label="Şehir seç" />
        </div>
      )}
    </section>
  );
}
