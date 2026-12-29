import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingsPage from "@/components/market/ListingsPage";
import { HIDDEN_FROM_GOOGLE } from "@/lib/google-index";
import { getListings, MIN_LISTINGS_TO_INDEX_NARROW, parseCursor } from "@/lib/listings";
import { categoryBySlug, cityBySlug, locative } from "@/lib/taxonomy";
import { CATEGORY_SEO } from "@/lib/category-seo";

export const revalidate = 60;

type Params = Promise<{ kategori: string; sehir: string }>;
type SP = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const { kategori, sehir } = await params;
  const cat = categoryBySlug(kategori);
  const city = cityBySlug(sehir);
  if (!cat || !city) return {};
  const sp = await searchParams;
  const { items } = await getListings({ category: cat.name, city: city.name, limit: MIN_LISTINGS_TO_INDEX_NARROW });
  return {
    title: `${city.name} ${(CATEGORY_SEO[cat.slug]?.h1 ?? `${cat.name} takas ilanları`).replace(/^./, (c) => c.toLocaleLowerCase("tr"))}`,
    description: `${city.name} ilindeki ${cat.name} takas ilanları. Takasla ile ${locative(city.name)} kullanmadığın eşyayı takas et.`,
    alternates: { canonical: `/kategori/${cat.slug}/${city.slug}` },
    // İlan olmayan kombinasyonlar dizine eklenmez (ince içerik oluşmasın).
    robots: items.length < MIN_LISTINGS_TO_INDEX_NARROW || sp.sonraki ? { index: false, follow: true } : HIDDEN_FROM_GOOGLE,
  };
}

export default async function KategoriSehirPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const { kategori, sehir } = await params;
  const cat = categoryBySlug(kategori);
  const city = cityBySlug(sehir);
  if (!cat || !city) notFound();
  const sp = await searchParams;
  const { items, nextCursor } = await getListings({
    category: cat.name,
    city: city.name,
    cursor: parseCursor(sp.sonraki),
    limit: 24,
  });

  return (
    <ListingsPage
      title={`${city.name} ${cat.name} ilanları`}
      intro={`${city.name} ilinde ${cat.name} kategorisinde takasa açık ürünler.`}
      crumbs={[
        { name: "İlanlar", href: "/ilanlar" },
        { name: cat.name, href: `/kategori/${cat.slug}` },
        { name: city.name, href: `/kategori/${cat.slug}/${city.slug}` },
      ]}
      listings={items}
      nextCursor={nextCursor}
      basePath={`/kategori/${cat.slug}/${city.slug}`}
      activeCategory={cat.slug}
      filterState={{ kategori: cat.slug, sehir: city.slug }}
      related={{
        title: "Diğer",
        links: [
          { name: `Tüm ${cat.name}`, slug: cat.slug, count: 0, href: `/kategori/${cat.slug}` },
          { name: `${city.name} tüm ilanlar`, slug: city.slug, count: 0, href: `/sehir/${city.slug}` },
        ],
      }}
      emptyText={`${city.name} için bu kategoride şu an ilan yok.`}
      empty={{
        hint: `${cat.name} kategorisinde diğer illerdeki ilanlara ya da ${city.name} ilindeki tüm ilanlara bakabilirsin.`,
        actions: [
          { label: `Tüm ${cat.name} ilanları`, href: `/kategori/${cat.slug}` },
          { label: `${city.name} ilanları`, href: `/sehir/${city.slug}` },
        ],
      }}
    />
  );
}
