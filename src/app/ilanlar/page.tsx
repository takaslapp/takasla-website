import type { Metadata } from "next";
import Link from "next/link";
import ListingsPage from "@/components/market/ListingsPage";
import { filterHref, type FilterState } from "@/lib/filter-href";
import { getAllListings, getFacets, getListings, isInCity, OPEN_OFFER_PARAM, parseCursor, type Listing } from "@/lib/listings";
import { CONDITIONS, matchesCondition, SORTS, sortListings } from "@/lib/listing-filters";
import { nearResults, searchListings } from "@/lib/search";
import { matchesTopic } from "@/lib/takas-topics";
import { categoryBySlug, cityBySlug, isOpenToAnyOffer, parseLocation, slugify } from "@/lib/taxonomy";

export const revalidate = 60;

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

const PAGE_SIZE = 48;

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 80) ?? "";
}

const OPEN_HREF = `/ilanlar?${OPEN_OFFER_PARAM.key}=${OPEN_OFFER_PARAM.value}`;

/** Adresteki filtreler; tanınmayan değerler yok sayılır. */
function readState(sp: Awaited<SP>): FilterState {
  const sehir = cityBySlug(first(sp.sehir))?.slug;
  const sirala = SORTS.find((s) => s.value === first(sp.sirala))?.value;
  return {
    q: first(sp.q) || undefined,
    kategori: categoryBySlug(first(sp.kategori))?.slug,
    sehir,
    durum: CONDITIONS.find((c) => c.value === first(sp.durum))?.value,
    sirala: sirala === "yakin" && !sehir ? undefined : sirala,
    teklif: first(sp[OPEN_OFFER_PARAM.key]) === OPEN_OFFER_PARAM.value ? OPEN_OFFER_PARAM.value : undefined,
  };
}

const isOnlyOpen = (f: FilterState) => Boolean(f.teklif) && !f.q && !f.kategori && !f.sehir && !f.durum && !f.sirala;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const f = readState(sp);
  const { q } = f;
  const open = isOnlyOpen(f);
  const narrowed = Object.values(f).some(Boolean) || Boolean(first(sp.sonraki)) || Boolean(first(sp.sayfa));
  return {
    title: q ? `"${q}" takas ilanları` : open ? "Her teklife açık takas ilanları" : "Tüm takas ilanları",
    description: q
      ? `Takasla'da "${q}" için yayındaki takas ilanları.`
      : open
        ? "Karşılığında belirli bir ürün istemeyen, her teklife açık takas ilanları. Elindeki eşyayla teklif ver."
        : "Takasla'da yayındaki tüm eşya takası ilanları. Elektronik, giyim, ev eşyası ve daha fazlası; kullanmadığın eşyayla takas et.",
    alternates: { canonical: open ? OPEN_HREF : "/ilanlar" },
    // Arama sonuçları, filtreler ve sonraki sayfalar dizine eklenmez, bağlantıları takip edilir.
    robots: narrowed ? { index: false, follow: true } : undefined,
  };
}

function cityCounts(listings: Listing[]) {
  const counts = new Map<string, { name: string; slug: string; count: number }>();
  for (const l of listings) {
    const name = parseLocation(l.location).city;
    if (!name) continue;
    const slug = slugify(name);
    const c = counts.get(slug) ?? { name, slug, count: 0 };
    c.count++;
    counts.set(slug, c);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

export default async function IlanlarPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const f = readState(sp);
  const all = await getAllListings();

  if (!Object.values(f).some(Boolean)) {
    const [{ items, nextCursor }, facets] = await Promise.all([
      getListings({ cursor: parseCursor(sp.sonraki), limit: 24 }),
      getFacets(),
    ]);
    return (
      <ListingsPage
        title="Tüm takas ilanları"
        intro={`${facets.total} ilan yayında. En yeni ilanlar önce listelenir.`}
        crumbs={[{ name: "İlanlar", href: "/ilanlar" }]}
        listings={items}
        nextCursor={nextCursor}
        basePath="/ilanlar"
        related={{ title: "Şehirler", links: facets.cities.slice(0, 15).map((c) => ({ ...c, href: `/sehir/${c.slug}` })) }}
        filterState={f}
        filters={[
          { label: "Her teklife açık", href: OPEN_HREF, active: false, count: all.filter((l) => isOpenToAnyOffer(l.wantedItem)).length },
        ]}
      />
    );
  }

  const search = f.q ? searchListings(all, f.q) : null;
  const found = search?.items ?? all;
  const category = f.kategori ? categoryBySlug(f.kategori)?.name : undefined;
  const city = f.sehir ? cityBySlug(f.sehir)?.name : undefined;

  // Şehir dışındaki filtreler: şehir sayıları bu listeden hesaplanır, böylece sonuçlarla tutarlı kalır.
  const beforeOpen = found.filter((l) => (!category || l.category === category) && (!f.durum || matchesCondition(l, f.durum)));
  const beforeCity = f.teklif ? beforeOpen.filter((l) => isOpenToAnyOffer(l.wantedItem)) : beforeOpen;
  // "Yakın" sıralamasında diğer iller de kalır; seçilen şehre yakından uzağa dizilir.
  const cityFilter = (l: Listing) => !city || f.sirala === "yakin" || isInCity(l, city);
  const results = sortListings(beforeCity.filter(cityFilter), f.sirala ?? "", f.sehir);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(Math.max(Math.trunc(Number(first(sp.sayfa))) || 1, 1), pages);
  const topic = search?.topic ?? null;
  const wanting = topic ? all.filter((l) => matchesTopic(l.wantedItem, topic)).length : 0;

  let near: Listing[] = [];
  let nearTitle = "";
  if (results.length === 0) {
    near = found.length > 0 ? found.slice(0, 12) : f.q ? nearResults(all, f.q) : [];
    nearTitle = found.length > 0 ? (f.q ? `Filtresiz "${f.q}" sonuçları` : "Diğer ilanlar") : "Benzer ilanlar";
    if (near.length === 0) {
      near = all.slice(0, 12);
      nearTitle = "Son eklenen ilanlar";
    }
  }

  return (
    <ListingsPage
      title={f.q ? `"${f.q}" için sonuçlar` : isOnlyOpen(f) ? "Her teklife açık ilanlar" : "Takas ilanları"}
      intro={
        results.length === 0
          ? undefined
          : isOnlyOpen(f)
            ? "Bu ilanların sahipleri karşılığında belirli bir ürün istemiyor. Elindeki herhangi bir eşyayla teklif verebilirsin."
            : `${results.length} ilan bulundu.${f.sirala === "yakin" && city ? ` ${city} iline yakın olanlar önce.` : ""}`
      }
      note={
        search?.corrected || topic ? (
          <>
            {search?.corrected && (
              <p>
                &quot;{f.q}&quot; için ilan yok; <strong className="font-medium">{search.corrected}</strong> sonuçları gösteriliyor.
              </p>
            )}
            {topic && (
              <p>
                <Link
                  href={`/eslestir?${new URLSearchParams({ istiyorum: topic.name })}`}
                  rel="nofollow"
                  prefetch={false}
                  className="font-medium text-link underline"
                >
                  Elindekini yaz, sana uyan {topic.name} ilanlarını bul
                </Link>
                {wanting > 0 && (
                  <>
                    {" "}
                    ya da{" "}
                    <Link href={`/takas/${topic.slug}#isteyenler`} className="text-link underline">
                      karşılığında {topic.name} isteyen {wanting} ilana bak
                    </Link>
                  </>
                )}
                .
              </p>
            )}
          </>
        ) : undefined
      }
      crumbs={[{ name: "İlanlar", href: "/ilanlar" }]}
      listings={results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
      nextCursor={null}
      nextHref={page < pages ? filterHref(f, page + 1) : null}
      basePath="/ilanlar"
      query={f.q}
      activeCategory={f.kategori}
      related={
        f.sehir
          ? undefined
          : {
              title: "Bu sonuçların şehirleri",
              links: cityCounts(beforeCity)
                .slice(0, 15)
                .map((c) => ({ ...c, href: filterHref({ ...f, sehir: c.slug }) })),
            }
      }
      filterState={f}
      filters={[
        {
          label: "Her teklife açık",
          href: filterHref({ ...f, teklif: f.teklif ? undefined : OPEN_OFFER_PARAM.value }),
          active: Boolean(f.teklif),
          count: beforeOpen.filter(cityFilter).filter((l) => isOpenToAnyOffer(l.wantedItem)).length,
        },
      ]}
      emptyText={f.q && found.length === 0 ? `"${f.q}" için şu an ilan yok.` : "Bu filtrelere uyan ilan yok."}
      empty={{
        hint: f.q && found.length === 0 ? "Daha genel bir kelime deneyebilir ya da aşağıdaki ilanlara bakabilirsin." : "Filtrelerden birini kaldırmayı dene.",
        actions: [
          ...(f.q && found.length > 0 ? [{ label: "Filtreleri temizle", href: filterHref({ q: f.q }) }] : []),
          { label: "Tüm ilanları gör", href: "/ilanlar" },
        ],
      }}
      suggestions={near.length > 0 ? { title: nearTitle, listings: near } : undefined}
    />
  );
}
