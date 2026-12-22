import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/market/SiteHeader";
import CategoryBar from "@/components/market/CategoryBar";
import BannerStrip from "@/components/market/BannerStrip";
import NearbyListings from "@/components/market/NearbyListings";
import ListingGrid from "@/components/market/ListingGrid";
import ShuffledRow from "@/components/market/ShuffledRow";
import CategoryTiles from "@/components/market/CategoryTiles";
import Footer from "@/components/Footer";
import BlogCard from "@/components/blog/BlogCard";
import HomeSeoText from "@/components/market/HomeSeoText";
import SwapExampleBand from "@/components/market/SwapExampleBand";
import MutualPairs from "@/components/market/MutualPairs";
import ListingRow from "@/components/market/ListingRow";
import { mutualPairs } from "@/lib/mutual-pairs";
import { getTopicListings, getWantingCounts } from "@/lib/takas-data";
import { matchesTopic, TAKAS_TOPICS, topicBySlug } from "@/lib/takas-topics";
import { getAllListings, getBanners, getFacets, toSummary } from "@/lib/listings";
import { categorySlug, isOpenToAnyOffer } from "@/lib/taxonomy";
import { getAllPostsAsync } from "@/data/blog-posts";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Eşya Takası Sitesi ve Takas Uygulaması | Takasla" },
  description:
    "Kullanmadığın ikinci el eşyayı ücretsiz ilan ver; telefon, elektronik, giyim ve ev eşyalarını para ödemeden takas et. Türkiye genelinde güncel takas ilanları Takasla'da.",
  openGraph: {
    title: "Eşya Takası Sitesi ve Takas Uygulaması | Takasla",
    description: "Kullanmadığın eşyayı ücretsiz ilan ver, ihtiyacın olan ürünle para ödemeden takas et.",
    url: "https://takaslapp.com",
    type: "website",
    siteName: "Takasla",
    locale: "tr_TR",
    images: [{ url: "/images/takasla-icon.jpg", width: 1024, height: 1024, alt: "Takasla" }],
  },
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [banners, all, facets, posts, wantingCounts, phones] = await Promise.all([
    getBanners(),
    getAllListings(),
    getFacets(),
    getAllPostsAsync(),
    getWantingCounts(),
    getTopicListings(topicBySlug("telefon")!),
  ]);

  const withImage = all.filter((l) => l.imageUrl);
  const byViews = [...withImage].sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));

  // Kategori vitrini: her kategoriden en çok görüntülenen ilanın görseli
  const tiles = facets.categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    count: c.count,
    imageUrl: byViews.find((l) => l.category && categorySlug(l.category) === c.slug)?.imageUrl ?? null,
  }));

  // Aynı ilan ana sayfada birden fazla bölümde görünmesin: her ilan yalnızca ilk uygun bölüme girer.
  const used = new Set<number>();
  const take = <T extends { listingNo: number }>(items: T[], max = Infinity): T[] => {
    const out: T[] = [];
    for (const l of items) {
      if (out.length >= max) break;
      if (used.has(l.listingNo)) continue;
      used.add(l.listingNo);
      out.push(l);
    }
    return out;
  };

  const newest = take(all, 12);

  // Tanıtım bandındaki örnek: önce elle seçilen ilan (Luxell fırın → robot süpürge); yayından
  // kalkarsa fotoğraflı, karşılığında belirli bir ürün isteyen, kısa başlıklı başka bir ilan.
  const HERO_LISTING_NO = 60868612;
  const heroSample =
    withImage.find((l) => l.listingNo === HERO_LISTING_NO && !used.has(l.listingNo)) ??
    withImage.find(
      (l) =>
        !used.has(l.listingNo) &&
        l.wantedItem &&
        !isOpenToAnyOffer(l.wantedItem) &&
        l.wantedItem.length <= 40 &&
        l.title.length <= 40,
    ) ??
    null;
  if (heroSample) used.add(heroSample.listingNo);

  // Birbirinin istediğini veren ilanlar. "Son eklenenler"deki bir ilan burada da görünebilir: konu ikisinin ilişkisi.
  const pairs = mutualPairs(all, 4);
  pairs.flat().forEach((l) => used.add(l.listingNo));

  // Telefon en çok aranan takas: önce telefon verenler (iPhone başta), ardından telefon isteyenler
  const isIphone = (title: string) => Number(matchesTopic(title, topicBySlug("iphone")!));
  const phoneRow = take(
    [...[...phones.own].sort((a, b) => isIphone(b.title) - isIphone(a.title)), ...phones.wanting].filter((l) => l.imageUrl),
    12,
  );

  // "Elindeki eşyayı isteyenler": karşılığında bu ürünü isteyen ilanı olan konular
  const wantedShortcuts = TAKAS_TOPICS.map((t) => ({ name: t.name, slug: t.slug, count: wantingCounts.get(t.slug) ?? 0 }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const openCandidates = withImage.filter((l) => !used.has(l.listingNo) && isOpenToAnyOffer(l.wantedItem));
  // 4'ten az ilan varsa şerit gösterilmez; ilanlar diğer bölümlerde kalır.
  const openToAnyOffer = openCandidates.length >= 4 ? take(openCandidates, 24).map(toSummary) : [];

  // Ana sayfada elektronik baskın kalmasın: sana özel seçim, kategorilerden dengeli bir havuz
  const perCategory = new Map<string, typeof withImage>();
  for (const l of withImage) {
    if (used.has(l.listingNo)) continue;
    const k = l.category || "diger";
    const list = perCategory.get(k) ?? [];
    if (list.length < 6) list.push(l);
    perCategory.set(k, list);
  }
  const balancedPool = take([...perCategory.values()].flat()).map(toSummary);

  // İlanı olan, elektronik dışındaki iki kategori için ayrı şerit
  const categoryRows = facets.categories
    .filter((c) => c.count >= 4)
    .slice(1, 3)
    .map((c) => ({ ...c, items: take(withImage.filter((l) => l.category && categorySlug(l.category) === c.slug)).map(toSummary) }))
    .filter((c) => c.items.length >= 4);

  const cityCounts = Object.fromEntries(facets.cities.map((c) => [c.name, c.count]));

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CategoryBar />

      <main className="flex-1 pb-12">
        <h1 className="sr-only">Takasla: eşya takası sitesi ve takas ilanları</h1>

        <BannerStrip banners={banners} />

        <NearbyListings cityCounts={cityCounts} />

        <section className="mx-auto max-w-6xl px-4 pt-10">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-lg font-semibold">Son eklenen ilanlar</h2>
            <span className="text-sm text-muted">{facets.total} ilan yayında</span>
          </div>
          <ListingGrid listings={newest} nextCursor={null} basePath="/ilanlar" />
          <div className="mt-6 text-center">
            <Link
              href="/ilanlar"
              className="inline-flex h-11 items-center rounded-lg border border-ink px-6 text-sm font-medium hover:bg-ink hover:text-white"
            >
              Tüm ilanları gör ({facets.total})
            </Link>
          </div>
        </section>

        <SwapExampleBand sample={heroSample} />

        <MutualPairs pairs={pairs} />

        {wantedShortcuts.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-8" aria-labelledby="isteyenler">
            <h2 id="isteyenler" className="text-lg font-semibold">
              Elindeki eşyayı isteyenler
            </h2>
            <p className="text-sm text-muted">
              Elinde bunlardan biri varsa karşılığında onu isteyen ilanlar var. Tıkla, doğrudan eşleşmeleri gör.
            </p>
            <ul className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {wantedShortcuts.map((t) => (
                <li key={t.slug} className="shrink-0">
                  <Link
                    href={`/takas/${t.slug}#isteyenler`}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm hover:border-ink"
                  >
                    <span className="font-medium">Elimde {t.name} var</span>
                    <span className="text-muted">{t.count} kişi istiyor</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {phoneRow.length >= 4 && (
          <ListingRow
            title="Telefon ve iPhone takası"
            subtitle="Telefonunu takas edenler ve karşılığında telefon isteyenler"
            listings={phoneRow}
            links={[
              { href: "/takas/iphone", label: "iPhone takas" },
              { href: "/takas/telefon", label: "Telefon takas" },
            ]}
          />
        )}

        <CategoryTiles tiles={tiles} />

        {openToAnyOffer.length >= 4 && (
          <ShuffledRow
            title="Her teklife açık ilanlar"
            subtitle="Elindeki herhangi bir ürünle teklif verebilirsin"
            pool={openToAnyOffer}
            salt={7}
          />
        )}

        <ShuffledRow
          title="Sana özel seçtiklerimiz"
          subtitle="Her girişinde farklı kategorilerden yeni öneriler"
          pool={balancedPool}
          moreHref="/ilanlar"
          moreLabel="Tüm ilanlar"
        />

        {categoryRows.map((c, i) => (
          <ShuffledRow
            key={c.slug}
            title={`${c.name} ilanları`}
            pool={c.items}
            moreHref={`/kategori/${c.slug}`}
            salt={21 + i}
          />
        ))}

        {posts.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-12" aria-labelledby="rehberler">
            <div className="mb-4 flex items-end justify-between gap-4">
              <h2 id="rehberler" className="text-lg font-semibold">
                Takas rehberleri
              </h2>
              <Link href="/blog" className="shrink-0 text-sm text-link hover:underline">
                Tüm rehberler
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 6).map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        )}

        <HomeSeoText cities={facets.cities} posts={posts} />
      </main>

      <Footer />
    </div>
  );
}
