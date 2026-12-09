import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/market/SiteHeader";
import CategoryBar from "@/components/market/CategoryBar";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import ListingGrid from "@/components/market/ListingGrid";
import TopicCityFilter from "@/components/market/TopicCityFilter";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { getListings } from "@/lib/listings";
import { absoluteUrl } from "@/lib/site";
import { listingPath, parseLocation, slugify } from "@/lib/taxonomy";
import { TAKAS_TOPICS, topicBySlug } from "@/lib/takas-topics";
import { getTopicCounts, getTopicListings } from "@/lib/takas-data";
import { getAllPostsAsync } from "@/data/blog-posts";
import { postsForTopic } from "@/lib/post-topic";

export const revalidate = 60;

type Params = Promise<{ konu: string }>;

export function generateStaticParams() {
  return TAKAS_TOPICS.map((t) => ({ konu: t.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { konu } = await params;
  const t = topicBySlug(konu);
  if (!t) return {};
  const { own } = await getTopicListings(t);
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: `/takas/${t.slug}` },
    // Bu ürüne ait yayında ilan yoksa sayfa dizine eklenmez (ince içerik olmasın).
    robots: own.length === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title: t.title, description: t.description, url: `/takas/${t.slug}` },
  };
}

export default async function TakasKonuPage({ params }: { params: Params }) {
  const { konu } = await params;
  const t = topicBySlug(konu);
  if (!t) notFound();

  const [{ own, wanting }, counts, posts] = await Promise.all([getTopicListings(t), getTopicCounts(), getAllPostsAsync()]);
  // Bu ürünle ilgili rehberler (yazıdan bu sayfaya bağlantı var; buradan da yazıya dönülsün)
  const guides = postsForTopic(posts, t);
  const catSlug = slugify(t.category);
  const cityCounts: Record<string, number> = {};
  for (const l of own.slice(0, 48)) {
    const c = parseLocation(l.location).city;
    if (c) cityCounts[slugify(c)] = (cityCounts[slugify(c)] ?? 0) + 1;
  }

  // Az ilan varsa aynı kategoriden yenilerini göster
  let fallback: typeof own = [];
  if (own.length < 6) {
    const ownNos = new Set([...own, ...wanting].map((l) => l.listingNo));
    const { items } = await getListings({ category: t.category, limit: 24 });
    fallback = items.filter((l) => !ownNos.has(l.listingNo)).slice(0, 12 - Math.min(own.length, 6));
  }

  const related = t.related
    .map((s) => TAKAS_TOPICS.find((x) => x.slug === s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    ...(own.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: t.h1,
            itemListElement: own.slice(0, 30).map((l, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl(listingPath(l)),
              name: l.title,
            })),
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CategoryBar active={catSlug} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Breadcrumbs
          items={[
            { name: "Takas", href: "/takas" },
            { name: `${t.name} takas`, href: `/takas/${t.slug}` },
          ]}
        />
        <div className="mb-5 mt-3">
          <h1 className="text-xl font-semibold sm:text-2xl">{t.h1}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">{t.intro}</p>
          <p className="mt-2 text-xs text-muted">
            {own.length > 0 ? `${own.length} ilan yayında` : "Şu an yayında ilan yok"}
            {wanting.length > 0 && ` · ${wanting.length} kişi karşılığında ${t.name.toLocaleLowerCase("tr")} istiyor`}
          </p>
        </div>

        {own.length > 0 ? (
          <>
            {/* Üstteki konum seçiminden gelen ?sehir= filtresi: sayfa statik kalır, kartlar tarayıcıda süzülür */}
            <Suspense fallback={null}>
              <TopicCityFilter
                targetId="konu-ilanlari"
                topicName={t.name}
                basePath={`/takas/${t.slug}`}
                cityCounts={cityCounts}
              />
            </Suspense>
            <div id="konu-ilanlari">
              <ListingGrid listings={own.slice(0, 48)} />
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-line px-6 py-10 text-center">
            <p className="font-medium">Şu an yayında {t.name.toLocaleLowerCase("tr")} ilanı yok.</p>
            <p className="mt-1 text-sm text-muted">
              Elinde varsa ilk ilanı sen ver; aşağıda karşılığında {t.name.toLocaleLowerCase("tr")} isteyenleri
              görebilirsin.
            </p>
          </div>
        )}

        {wanting.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-semibold">Karşılığında {t.name.toLocaleLowerCase("tr")} isteyen ilanlar</h2>
            <p className="mb-4 mt-1 max-w-3xl text-sm text-muted">
              Elinde {t.name.toLocaleLowerCase("tr")} varsa bu kişiler seninle takas yapmaya açık. İlanı aç,
              uygulamadan teklif gönder.
            </p>
            <ListingGrid listings={wanting.slice(0, 18)} />
          </section>
        )}

        {fallback.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-semibold">{t.category} kategorisinde diğer takas ilanları</h2>
            <div className="mt-4">
              <ListingGrid listings={fallback} />
            </div>
            <Link href={`/kategori/${catSlug}`} className="mt-4 inline-block text-sm font-medium text-link underline">
              Tüm {t.category} ilanları
            </Link>
          </section>
        )}

        {guides.length > 0 && (
          <section className="mt-12" aria-labelledby="rehberler">
            <h2 id="rehberler" className="text-lg font-semibold">
              {t.name} takası rehberleri
            </h2>
            <ul className="mt-3 space-y-2">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/blog/${g.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line p-4 hover:border-ink"
                  >
                    <span className="text-sm">
                      <span className="block font-medium">{g.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-muted">{g.excerpt}</span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-lg">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14 grid gap-8 border-t border-line pt-8 text-[14px] leading-relaxed text-muted md:grid-cols-2">
          {t.sections.map((sec) => (
            <div key={sec.heading}>
              <h2 className="font-semibold text-ink">{sec.heading}</h2>
              <p className="mt-2">{sec.text}</p>
            </div>
          ))}
        </section>

        <section className="mt-10">
          <h2 className="font-semibold">{t.name} takası hakkında sık sorulanlar</h2>
          <div className="mt-3 divide-y divide-line rounded-lg border border-line">
            {t.faq.map((f) => (
              <details key={f.q} className="group px-4 py-3">
                <summary className="cursor-pointer list-none text-[14px] font-medium marker:hidden">
                  <span className="mr-2 inline-block transition-transform group-open:rotate-90">›</span>
                  {f.q}
                </summary>
                <p className="mt-2 pl-4 text-[14px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <nav className="mt-10" aria-label="Benzer takaslar">
            <p className="mb-2 text-sm text-muted">Benzer takaslar</p>
            <ul className="flex flex-wrap gap-2 text-sm">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/takas/${r.slug}`}
                    className="inline-block rounded-md border border-line px-2.5 py-1 hover:border-ink"
                  >
                    {r.name} takas
                    {(counts.get(r.slug) ?? 0) > 0 && <span className="text-muted"> ({counts.get(r.slug)})</span>}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/takas" className="inline-block rounded-md border border-line px-2.5 py-1 hover:border-ink">
                  Tüm takas konuları
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </main>
      <Footer />
    </div>
  );
}
