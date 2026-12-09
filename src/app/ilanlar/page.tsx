import type { Metadata } from "next";
import ListingsPage from "@/components/market/ListingsPage";
import { getAllListings, getFacets, getListings, OPEN_OFFER_PARAM, parseCursor } from "@/lib/listings";
import { isOpenToAnyOffer } from "@/lib/taxonomy";

export const revalidate = 60;

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 80) ?? "";
}

const OPEN_HREF = `/ilanlar?${OPEN_OFFER_PARAM.key}=${OPEN_OFFER_PARAM.value}`;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const q = first(sp.q);
  const paged = Boolean(first(sp.sonraki));
  const open = first(sp[OPEN_OFFER_PARAM.key]) === OPEN_OFFER_PARAM.value;
  return {
    title: q ? `"${q}" takas ilanları` : open ? "Her teklife açık takas ilanları" : "Tüm takas ilanları",
    description: q
      ? `Takasla'da "${q}" için yayındaki takas ilanları.`
      : open
        ? "Karşılığında belirli bir ürün istemeyen, her teklife açık takas ilanları. Elindeki eşyayla teklif ver."
        : "Takasla'da yayındaki tüm eşya takası ilanları. Elektronik, giyim, ev eşyası ve daha fazlası; kullanmadığın eşyayla takas et.",
    alternates: { canonical: open && !q ? OPEN_HREF : "/ilanlar" },
    // Arama sonuçları, filtreler ve sonraki sayfalar dizine eklenmez, bağlantıları takip edilir.
    robots: q || paged || open ? { index: false, follow: true } : undefined,
  };
}

export default async function IlanlarPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = first(sp.q);
  const open = first(sp[OPEN_OFFER_PARAM.key]) === OPEN_OFFER_PARAM.value;
  const cursor = parseCursor(sp.sonraki);
  const [{ items, nextCursor }, facets, all] = await Promise.all([
    open ? Promise.resolve({ items: [], nextCursor: null }) : getListings({ search: q || undefined, cursor, limit: 24 }),
    getFacets(),
    getAllListings(),
  ]);
  const openListings = all.filter((l) => isOpenToAnyOffer(l.wantedItem));

  return (
    <ListingsPage
      title={q ? `"${q}" için sonuçlar` : open ? "Her teklife açık ilanlar" : "Tüm takas ilanları"}
      intro={
        q
          ? undefined
          : open
            ? "Bu ilanların sahipleri karşılığında belirli bir ürün istemiyor. Elindeki herhangi bir eşyayla teklif verebilirsin."
            : `${facets.total} ilan yayında. En yeni ilanlar önce listelenir.`
      }
      crumbs={[{ name: "İlanlar", href: "/ilanlar" }]}
      listings={open ? openListings.slice(0, 96) : items}
      nextCursor={open ? null : nextCursor}
      basePath="/ilanlar"
      params={{ q: q || undefined }}
      query={q}
      related={{
        title: "Şehirler",
        links: facets.cities.slice(0, 15).map((c) => ({ ...c, href: `/sehir/${c.slug}` })),
      }}
      filters={
        q
          ? undefined
          : [{ label: "Her teklife açık", href: open ? "/ilanlar" : OPEN_HREF, active: open, count: openListings.length }]
      }
    />
  );
}
