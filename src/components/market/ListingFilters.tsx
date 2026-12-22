import { getFacets } from "@/lib/listings";
import { CATEGORY_LIST, cityBySlug } from "@/lib/taxonomy";
import { CONDITIONS, SORTS } from "@/lib/listing-filters";
import type { FilterState } from "@/lib/filter-href";
import FilterBar from "./FilterBar";

/** Filtre çubuğunun seçeneklerini hazırlar: yalnızca ilan bulunan şehirler ve seçili şehir listelenir. */
export default async function ListingFilters({ state }: { state: FilterState }) {
  const { cities } = await getFacets();
  const options = cities.map((c) => ({ value: c.slug, label: c.name }));
  const selected = state.sehir ? cityBySlug(state.sehir) : undefined;
  if (selected && !options.some((o) => o.value === selected.slug)) options.push({ value: selected.slug, label: selected.name });
  options.sort((a, b) => a.label.localeCompare(b.label, "tr"));

  return (
    <FilterBar
      state={state}
      categories={CATEGORY_LIST.map((c) => ({ value: c.slug, label: c.name }))}
      cities={options}
      conditions={CONDITIONS.map(({ value, label }) => ({ value, label }))}
      sorts={SORTS.filter((s) => state.q || s.value !== "yeni").map(({ value, label }) => ({ value, label }))}
    />
  );
}
