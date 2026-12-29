import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingsPage from "@/components/market/ListingsPage";
import { getAllListings, getListings, parseCursor } from "@/lib/listings";
import { GOOGLE_CATEGORIES, HIDDEN_FROM_GOOGLE } from "@/lib/google-index";
import { categorySummary } from "@/lib/swap-summary";
import { CATEGORY_SEO } from "@/lib/category-seo";
import { CATEGORY_LIST, categoryBySlug, parseLocation, slugify } from "@/lib/taxonomy";
import { topicsForCategory } from "@/lib/takas-topics";
import { getTopicCounts } from "@/lib/takas-data";

export const revalidate = 60;

/** Boş kategoride önerilecek en yakın kategori */
const NEIGHBOR: Record<string, { name: string; slug: string }> = {
  "yapi-market-bahce": { name: "Ev, Yaşam & Dekorasyon", slug: "ev-yasam-dekorasyon" },
  "ev-yasam-dekorasyon": { name: "Yapı Market & Bahçe", slug: "yapi-market-bahce" },
  "oyun-konsol": { name: "Elektronik & Teknoloji", slug: "elektronik-teknoloji" },
  "elektronik-teknoloji": { name: "Oyun & Konsol", slug: "oyun-konsol" },
  "anne-bebek-cocuk": { name: "Giyim & Moda", slug: "giyim-moda" },
  "giyim-moda": { name: "Anne, Bebek & Çocuk", slug: "anne-bebek-cocuk" },
  "spor-doga-outdoor": { name: "Hobi, Müzik & Koleksiyon", slug: "hobi-muzik-koleksiyon" },
  "hobi-muzik-koleksiyon": { name: "Spor, Doğa & Outdoor", slug: "spor-doga-outdoor" },
};

type Params = Promise<{ kategori: string }>;
type SP = Promise<{ [key: string]: string | string[] | undefined }>;

export function generateStaticParams() {
  return CATEGORY_LIST.map((c) => ({ kategori: c.slug }));
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { kategori } = await params;
  const cat = categoryBySlug(kategori);
  if (!cat) return {};
  const sp = await searchParams;
  const { items } = await getListings({ category: cat.name, limit: 1 });
  const seo = CATEGORY_SEO[cat.slug];
  return {
    title: seo?.title ?? `${cat.name} takas ilanları`,
    description:
      seo?.description ?? `${cat.name} kategorisindeki takas ilanları. Kullanmadığın eşyayı para ödemeden takas et.`,
    alternates: { canonical: `/kategori/${cat.slug}` },
    robots: items.length === 0 || sp.sonraki ? { index: false, follow: true } : GOOGLE_CATEGORIES.has(cat.slug) ? undefined : HIDDEN_FROM_GOOGLE,
  };
}

export default async function KategoriPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { kategori } = await params;
  const cat = categoryBySlug(kategori);
  if (!cat) notFound();
  const sp = await searchParams;

  const [{ items, nextCursor }, all, topicCounts] = await Promise.all([
    getListings({ category: cat.name, cursor: parseCursor(sp.sonraki), limit: 24 }),
    getAllListings(),
    getTopicCounts(),
  ]);
  const topics = topicsForCategory(cat.name).map((t) => ({
    name: `${t.name} takas`,
    slug: t.slug,
    count: topicCounts.get(t.slug) ?? 0,
    href: `/takas/${t.slug}`,
  }));

  // Bu kategoride ilan bulunan şehirler
  const counts = new Map<string, { name: string; slug: string; count: number }>();
  for (const l of all) {
    if (l.category !== cat.name) continue;
    const c = parseLocation(l.location).city;
    if (!c) continue;
    const s = slugify(c);
    const f = counts.get(s) ?? { name: c, slug: s, count: 0 };
    f.count++;
    counts.set(s, f);
  }
  const cities = [...counts.values()].sort((a, b) => b.count - a.count);

  const seo = CATEGORY_SEO[cat.slug];
  return (
    <ListingsPage
      title={seo?.h1 ?? `${cat.name} takas ilanları`}
      intro={
        seo?.intro ??
        `${cat.name} kategorisinde takasa açık ürünler. İlanı aç, beğendiysen uygulamadan kendi ürününle teklif gönder.`
      }
      seoSections={sp.sonraki ? undefined : [...categorySummary(all.filter((l) => l.category === cat.name)), ...(seo?.sections ?? [])]}
      crumbs={[
        { name: "İlanlar", href: "/ilanlar" },
        { name: cat.name, href: `/kategori/${cat.slug}` },
      ]}
      listings={items}
      nextCursor={nextCursor}
      basePath={`/kategori/${cat.slug}`}
      activeCategory={cat.slug}
      filterState={{ kategori: cat.slug }}
      related={[
        { title: "Ürüne göre", links: topics },
        {
          title: "Şehre göre",
          links: cities.map((c) => ({ ...c, href: `/kategori/${cat.slug}/${c.slug}` })),
        },
      ]}
      emptyText="Bu kategoride şu an yayında ilan yok."
      empty={{
        hint: `Elinde ${cat.name} kategorisinde kullanmadığın bir şey varsa ilk ilanı sen ver; ya da yakın kategorideki ilanlara göz at.`,
        actions: [
          { label: "İlanını ver", href: "/indir", primary: true },
          ...(NEIGHBOR[cat.slug]
            ? [{ label: `${NEIGHBOR[cat.slug].name} ilanları`, href: `/kategori/${NEIGHBOR[cat.slug].slug}` }]
            : []),
          { label: "Tüm ilanlar", href: "/ilanlar" },
        ],
      }}
    />
  );
}
