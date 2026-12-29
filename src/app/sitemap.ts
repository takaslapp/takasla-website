import type { MetadataRoute } from "next";
import { getAllPostsAsync } from "@/data/blog-posts";
import { BLOG_REDIRECTS } from "@/data/blog-redirects";
import {
  getAllListings,
  getFacets,
  MIN_LISTINGS_TO_INDEX,
  type Listing,
} from "@/lib/listings";
import { GOOGLE_CATEGORIES, GOOGLE_CITIES, GOOGLE_TOPICS } from "@/lib/google-index";
import { parseLocation, slugify } from "@/lib/taxonomy";
import { TAKAS_TOPICS } from "@/lib/takas-topics";
import { getTopicListings } from "@/lib/takas-data";

// Yalnızca güçlü sayfalar: ilanlar, ilçeler ve yasal metinler bilerek yok (bkz. lib/google-index.ts).
// 60 saniyede bir yenilenir (ISR).
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://takaslapp.com";
  // Statik sayfaların içeriği değiştiğinde bu tarihi güncelleyin.
  // Her istekte "şimdi" göstermek Google'ın lastmod'a güvenini azaltır.
  const staticLastModified = new Date("2026-11-20");
  const [blogPosts, listings, facets, topics] = await Promise.all([
    getAllPostsAsync(),
    getAllListings(),
    getFacets(),
    Promise.all(
      TAKAS_TOPICS.map(async (t) => {
        const { own, wanting } = await getTopicListings(t);
        return { slug: t.slug, own, listingNos: new Set([...own, ...wanting].map((l) => l.listingNo)) };
      }),
    ),
  ]);

  const blogPostEntries: MetadataRoute.Sitemap = blogPosts.filter((p) => !BLOG_REDIRECTS[p.slug]).map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const postTimes = blogPosts
    .map((p) => Date.parse(p.updatedAt || p.publishedAt))
    .filter((t) => !Number.isNaN(t));
  const latestPostDate = postTimes.length ? new Date(Math.max(...postTimes)) : staticLastModified;

  const newestHome = listings[0]?.publishedAt ? new Date(listings[0].publishedAt) : staticLastModified;

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: newestHome,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/blog`,
      // Blog listesi, en son eklenen ya da güncellenen yazıyla değişir.
      lastModified: latestPostDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/hakkimizda`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/iletisim`,
      lastModified: new Date("2026-12-11"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/sss`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  // Her liste sayfasının tarihi, o sayfadaki en yeni ilandır. Hepsine sitenin en yeni ilan tarihini
  // yazmak yanlış bilgi olur; Google tutarsız lastmod değerlerini dikkate almaz.
  const newestOf = (match: (l: Listing) => boolean): Date => {
    const times = listings
      .filter(match)
      .map((l) => Date.parse(l.publishedAt || l.createdAt || ""))
      .filter((t) => !Number.isNaN(t));
    return times.length ? new Date(Math.max(...times)) : staticLastModified;
  };
  const newest = newestOf(() => true);
  const inPlace = (l: Listing, citySlug: string): boolean => slugify(parseLocation(l.location).city ?? "") === citySlug;
  const inCategory = (l: Listing, slug: string): boolean => Boolean(l.category) && slugify(l.category) === slug;

  const marketEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/ilanlar`, lastModified: newest, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/takas`, lastModified: newest, changeFrequency: "daily", priority: 0.8 },
    // Google'a sunulan ürün, kategori ve şehir sayfaları (liste: lib/google-index.ts)
    ...topics.filter((t) => t.own.length > 0 && GOOGLE_TOPICS.has(t.slug)).map((t) => ({
      url: `${baseUrl}/takas/${t.slug}`,
      lastModified: newestOf((l) => t.listingNos.has(l.listingNo)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${baseUrl}/nasil-calisir`, lastModified: new Date("2026-12-22"), changeFrequency: "monthly", priority: 0.7 },
    ...facets.categories.filter((c) => GOOGLE_CATEGORIES.has(c.slug)).map((c) => ({
      url: `${baseUrl}/kategori/${c.slug}`,
      lastModified: newestOf((l) => inCategory(l, c.slug)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...facets.cities.filter((c) => c.count >= MIN_LISTINGS_TO_INDEX && GOOGLE_CITIES.has(c.slug)).map((c) => ({
      url: `${baseUrl}/sehir/${c.slug}`,
      lastModified: newestOf((l) => inPlace(l, c.slug)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  return [...staticEntries, ...marketEntries, ...blogPostEntries];
}
