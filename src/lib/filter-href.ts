/** Liste filtrelerinin adresi. İstemcide de kullanılır; bu yüzden başka modül içe aktarmaz. */
export interface FilterState {
  q?: string;
  kategori?: string;
  sehir?: string;
  durum?: string;
  sirala?: string;
  teklif?: string;
}

const KEYS = ["q", "kategori", "sehir", "durum", "sirala", "teklif"] as const;

/** Yalnızca kategori ve/veya şehir seçiliyse o sayfanın kendi adresi, değilse /ilanlar?… */
export function filterHref(f: FilterState, page = 1): string {
  if (!f.q && !f.durum && !f.sirala && !f.teklif && page <= 1) {
    if (f.kategori) return `/kategori/${f.kategori}${f.sehir ? `/${f.sehir}` : ""}`;
    return f.sehir ? `/sehir/${f.sehir}` : "/ilanlar";
  }
  const sp = new URLSearchParams();
  for (const k of KEYS) if (f[k]) sp.set(k, f[k]!);
  if (page > 1) sp.set("sayfa", String(page));
  return `/ilanlar?${sp.toString()}`;
}
