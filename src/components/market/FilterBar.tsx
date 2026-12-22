"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { filterHref, type FilterState } from "@/lib/filter-href";

interface Option {
  value: string;
  label: string;
}

interface Props {
  state: FilterState;
  categories: Option[];
  cities: Option[];
  conditions: Option[];
  sorts: Option[];
}

/**
 * Kategori, şehir, durum ve sıralama seçimi. Seçim yapılınca sayfa hemen güncellenir;
 * JavaScript kapalıysa form normal GET isteğiyle ("Uygula") çalışır.
 */
export default function FilterBar({ state, categories, cities, conditions, sorts }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const change = (key: keyof FilterState, value: string) => {
    const next = { ...state, [key]: value || undefined };
    // Yakınlık sıralaması şehir olmadan anlamsız
    if (!next.sehir && next.sirala === "yakin") next.sirala = undefined;
    start(() => router.push(filterHref(next)));
  };

  const select = (key: "kategori" | "sehir" | "durum" | "sirala", label: string, empty: string, options: Option[]) => (
    <label className="shrink-0">
      <span className="sr-only">{label}</span>
      <select
        name={key}
        value={state[key] ?? ""}
        onChange={(e) => change(key, e.target.value)}
        className={`h-10 max-w-[13.5rem] cursor-pointer rounded-lg border bg-white px-2.5 text-base sm:text-sm ${
          state[key] ? "border-ink font-medium" : "border-line hover:border-ink"
        }`}
      >
        <option value="">{empty}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.value === "yakin" && !state.sehir}>
            {o.value === "yakin" && !state.sehir ? "Yakınımdakiler (önce şehir seç)" : o.label}
          </option>
        ))}
      </select>
    </label>
  );

  const active = state.kategori || state.sehir || state.durum || state.sirala || state.teklif;

  return (
    <form
      action="/ilanlar"
      method="get"
      aria-label="İlanları filtrele"
      className={`relative -mx-4 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 ${pending ? "opacity-60" : ""}`}
    >
      {state.q && <input type="hidden" name="q" value={state.q} />}
      {state.teklif && <input type="hidden" name="teklif" value={state.teklif} />}
      {select("kategori", "Kategori", "Tüm kategoriler", categories)}
      {select("sehir", "Şehir", "Tüm şehirler", cities)}
      {select("durum", "Ürün durumu", "Her durumda", conditions)}
      {select("sirala", "Sıralama", state.q ? "Sırala: en uygun" : "Sırala: en yeni", sorts)}
      <noscript>
        <button type="submit" className="h-10 rounded-lg bg-ink px-4 text-sm text-white">
          Uygula
        </button>
      </noscript>
      {active && (
        <button
          type="button"
          onClick={() => start(() => router.push(filterHref({ q: state.q })))}
          className="h-10 shrink-0 cursor-pointer px-2 text-sm text-link underline"
        >
          Filtreleri temizle
        </button>
      )}
    </form>
  );
}
