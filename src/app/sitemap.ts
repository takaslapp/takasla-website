import type { MetadataRoute } from "next";
import { getAllPostsAsync } from "@/data/blog-posts";
import { BLOG_REDIRECTS } from "@/data/blog-redirects";
import { AUTHORS, authorPath } from "@/data/authors";
import {
  getAllListings,
  getFacets,
  isSitemapWorthy,
  MIN_LISTINGS_TO_INDEX,
  MIN_LISTINGS_TO_INDEX_NARROW,
  type Listing,
} from "@/lib/listings";
import { categoryBySlug, listingPath, parseLocation, slugify } from "@/lib/taxonomy";
import { TAKAS_TOPICS } from "@/lib/takas-topics";
import { getTopicListings } from "@/lib/takas-data";

// 60 saniyede bir sitemap'i yeni ilan ve blog yazılarıyla otomatik güncelle (ISR)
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
      url: `${baseUrl}/kariyer`,
      lastModified: staticLastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/sss`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kullanim-kosullari`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/gizlilik-politikasi`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/kvkk-aydinlatma-metni`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/topluluk-kurallari`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/hesap-ve-veri-silme`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/iletisim-ve-ticari-bilgiler`,
      lastModified: staticLastModified,
      changeFrequency: "monthly",
      priority: 0.5,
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
  const inPlace = (l: Listing, citySlug: string, districtSlug?: string): boolean => {
    const { city, district } = parseLocation(l.location);
    if (!city || slugify(city) !== citySlug) return false;
    return !districtSlug || Boolean(district && slugify(district) === districtSlug);
  };
  const inCategory = (l: Listing, slug: string): boolean => Boolean(l.category) && slugify(l.category) === slug;

  const marketEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/ilanlar`, lastModified: newest, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/takas`, lastModified: newest, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/eslestir`, lastModified: new Date("2026-12-22"), changeFrequency: "monthly", priority: 0.7 },
    // Ürün takas sayfaları: yalnızca yayında ilanı olanlar (diğerleri noindex)
    ...topics.filter((t) => t.own.length > 0).map((t) => ({
      url: `${baseUrl}/takas/${t.slug}`,
      lastModified: newestOf((l) => t.listingNos.has(l.listingNo)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${baseUrl}/nasil-calisir`, lastModified: new Date("2026-12-22"), changeFrequency: "monthly", priority: 0.7 },
    // Yalnızca sitede sayfası olan kategoriler (bilinmeyen kategori 404 verir).
    ...facets.categories.filter((c) => categoryBySlug(c.slug)).map((c) => ({
      url: `${baseUrl}/kategori/${c.slug}`,
      lastModified: newestOf((l) => inCategory(l, c.slug)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...facets.cities.filter((c) => c.count >= MIN_LISTINGS_TO_INDEX).map((c) => ({
      url: `${baseUrl}/sehir/${c.slug}`,
      lastModified: newestOf((l) => inPlace(l, c.slug)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...facets.districts.filter((d) => d.count >= MIN_LISTINGS_TO_INDEX_NARROW).map((d) => ({
      url: `${baseUrl}/sehir/${d.citySlug}/${d.slug}`,
      lastModified: newestOf((l) => inPlace(l, d.citySlug, d.slug)),
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
  ];

  // Kategori + şehir kombinasyonları (yalnızca ilan olanlar)
  const comboCounts = new Map<string, number>();
  for (const l of listings) {
    const city = parseLocation(l.location).city;
    if (!l.category || !city) continue;
    const key = `${slugify(l.category)}/${slugify(city)}`;
    comboCounts.set(key, (comboCounts.get(key) ?? 0) + 1);
  }
  const combos = [...comboCounts]
    .filter(([k, n]) => n >= MIN_LISTINGS_TO_INDEX_NARROW && categoryBySlug(k.split("/")[0]))
    .map(([k]) => k.split("/"));
  const comboEntries: MetadataRoute.Sitemap = combos.map(([cat, city]) => ({
    url: `${baseUrl}/kategori/${cat}/${city}`,
    lastModified: newestOf((l) => inCategory(l, cat) && inPlace(l, city)),
    changeFrequency: "daily",
    priority: 0.6,
  }));

  const listingEntries: MetadataRoute.Sitemap = listings.filter(isSitemapWorthy).map((l) => ({
    url: `${baseUrl}${listingPath(l)}`,
    lastModified: new Date(l.publishedAt || l.createdAt || staticLastModified),
    changeFrequency: "weekly",
    priority: 0.7,
    images: l.imageUrl ? [l.imageUrl] : undefined,
  }));


  const authorEntries: MetadataRoute.Sitemap = AUTHORS.map((a) => ({
    url: `${baseUrl}${authorPath(a)}`,
    lastModified: blogPosts[0]?.publishedAt ? new Date(blogPosts[0].publishedAt) : staticLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.4,
  }));

  return [...staticEntries, ...marketEntries, ...comboEntries, ...listingEntries, ...blogPostEntries, ...authorEntries];
}
