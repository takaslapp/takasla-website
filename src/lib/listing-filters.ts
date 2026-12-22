import { normalizeText } from "./takas-topics";
import { placeDistance } from "./geo";
import { cityBySlug, parseLocation } from "./taxonomy";
import type { Listing } from "./listings";

/** Uygulamadaki çok sayıda durum adı, filtrede üç anlaşılır gruba toplanır. */
export const CONDITIONS = [
  { value: "sifir", label: "Sıfır / sıfır ayarında", re: /^ (sifir|etiketli|etiketsiz) / },
  { value: "temiz", label: "Temiz / az kullanılmış", re: /^ (temiz|az|iyi|koleksiyonluk) / },
  { value: "kullanilmis", label: "Kullanılmış", re: /^ (kullanilmis|giyilmis) / },
] as const;

export const SORTS = [
  { value: "yeni", label: "En yeni" },
  { value: "populer", label: "En çok görüntülenen" },
  { value: "yakin", label: "Seçtiğim şehre yakın" },
] as const;

export function matchesCondition(l: Pick<Listing, "conditionName">, value: string): boolean {
  const c = CONDITIONS.find((x) => x.value === value);
  return !c || c.re.test(normalizeText(l.conditionName));
}

/** Şehir filtresi: "yakin" sıralamasında diğer iller de kalır, yalnızca yakından uzağa dizilir. */
export function sortListings<T extends Pick<Listing, "publishedAt" | "viewCount" | "location">>(
  items: T[],
  sort: string,
  citySlug?: string,
): T[] {
  if (sort === "yeni") return [...items].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  if (sort === "populer") return [...items].sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));
  const city = sort === "yakin" && citySlug ? cityBySlug(citySlug) : undefined;
  if (!city) return items;
  return items
    .map((l, i) => ({ l, i, d: placeDistance(city.name, parseLocation(l.location).city ?? "") }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .map((x) => x.l);
}
