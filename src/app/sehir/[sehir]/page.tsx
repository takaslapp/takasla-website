import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingsPage from "@/components/market/ListingsPage";
import { getAllListings, getFacets, getListings, isInCity, MIN_LISTINGS_TO_INDEX, OPEN_OFFER_PARAM, parseCursor } from "@/lib/listings";
import { GOOGLE_CITIES, HIDDEN_FROM_GOOGLE } from "@/lib/google-index";
import { CITY_NOTES } from "@/lib/city-notes";
import { citySummary } from "@/lib/swap-summary";
import { cityBySlug, isOpenToAnyOffer, locative, parseLocation, slugify } from "@/lib/taxonomy";

const isOpen = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) === OPEN_OFFER_PARAM.value;

export const revalidate = 60;

type Params = Promise<{ sehir: string }>;
type SP = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { sehir } = await params;
  const city = cityBySlug(sehir);
  if (!city) return {};
  const sp = await searchParams;
  const { items } = await getListings({ city: city.name, limit: MIN_LISTINGS_TO_INDEX });
  return {
    title: `${city.name} takas ilanları`,
    description: `${city.name} ilindeki eşya takası ilanları. Elektronik, giyim, ev eşyası ve daha fazlasını ${locative(city.name)} takasla.`,
    alternates: {
      canonical: isOpen(sp[OPEN_OFFER_PARAM.key])
        ? `/sehir/${city.slug}?${OPEN_OFFER_PARAM.key}=${OPEN_OFFER_PARAM.value}`
        : `/sehir/${city.slug}`,
    },
    robots:
      items.length < MIN_LISTINGS_TO_INDEX || sp.sonraki || isOpen(sp[OPEN_OFFER_PARAM.key])
        ? { index: false, follow: true }
        : GOOGLE_CITIES.has(city.slug)
          ? undefined
          : HIDDEN_FROM_GOOGLE,
  };
}

export default async function SehirPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { sehir } = await params;
  const city = cityBySlug(sehir);
  if (!city) notFound();
  const sp = await searchParams;
  const open = isOpen(sp[OPEN_OFFER_PARAM.key]);

  const [{ items, nextCursor }, all, facets] = await Promise.all([
    open
      ? Promise.resolve({ items: [], nextCursor: null })
      : getListings({ city: city.name, cursor: parseCursor(sp.sonraki), limit: 24 }),
    getAllListings(),
    getFacets(),
  ]);
  const openListings = all.filter((l) => isInCity(l, city.name) && isOpenToAnyOffer(l.wantedItem));
  const base = `/sehir/${city.slug}`;
  const districts = facets.districts
    .filter((d) => d.citySlug === city.slug)
    .map((d) => ({ name: d.name, slug: d.slug, count: d.count, href: `/sehir/${city.slug}/${d.slug}` }));

  const counts = new Map<string, { name: string; slug: string; count: number }>();
  for (const l of all) {
    if (parseLocation(l.location).city !== city.name || !l.category) continue;
    const s = slugify(l.category);
    const f = counts.get(s) ?? { name: l.category, slug: s, count: 0 };
    f.count++;
    counts.set(s, f);
  }
  const cats = [...counts.values()].sort((a, b) => b.count - a.count);

  const inCity = locative(city.name);
  const note = CITY_NOTES[city.slug];
  const info = [
    ...citySummary(city.name, inCity, all.filter((l) => isInCity(l, city.name))),
    ...(note ? [{ heading: `${inCity} takas için nerede buluşmalı?`, text: note }] : []),
  ];

  return (
    <ListingsPage
      title={open ? `${locative(city.name)} her teklife açık ilanlar` : `${city.name} takas ilanları`}
      intro={
        open
          ? `${city.name} ilinde sahibi karşılığında belirli bir ürün istemeyen ilanlar. Elindeki eşyayla teklif ver.`
          : `${city.name} ilinde takasa açık ürünler. Yüz yüze teslim için yakınındaki ilanlara göz at.`
      }
      crumbs={[
        { name: "İlanlar", href: "/ilanlar" },
        { name: city.name, href: `/sehir/${city.slug}` },
      ]}
      listings={open ? openListings : items}
      nextCursor={open ? null : nextCursor}
      basePath={base}
      filterState={{ sehir: city.slug, teklif: open ? OPEN_OFFER_PARAM.value : undefined }}
      filters={
        openListings.length > 0 || open
          ? [
              {
                label: "Her teklife açık",
                href: open ? base : `${base}?${OPEN_OFFER_PARAM.key}=${OPEN_OFFER_PARAM.value}`,
                active: open,
                count: openListings.length,
              },
            ]
          : undefined
      }
      related={[
        { title: "İlçeye göre", links: districts },
        { title: "Kategoriye göre", links: cats.map((c) => ({ ...c, href: `/kategori/${c.slug}/${city.slug}` })) },
      ]}
      seoSections={open || sp.sonraki ? undefined : info}
      emptyText={`${city.name} için şu an yayında ilan yok.`}
    />
  );
}
