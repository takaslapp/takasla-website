import "server-only";
import { cache } from "react";
import { slugify, parseLocation } from "./taxonomy";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-rest";

/**
 * Supabase'deki herkese açık ilan verisi. Yalnızca sunucuda çalışır.
 * Web'de kullanıcının tam adı gösterilmez; yalnızca kullanıcı adı kullanılır.
 */

export interface ListingSeller {
  id: string | null;
  username: string | null;
  avatarUrl: string | null;
  city: string | null;
  rating: number | null;
  swapCount: number;
  isVerified: boolean;
  memberSince: string | null;
}

export interface Listing {
  id: string | null;
  listingNo: number;
  title: string;
  description: string;
  category: string;
  location: string;
  conditionName: string;
  wantedItem: string | null;
  specs: Record<string, string>;
  images: string[];
  imageUrl: string | null;
  publishedAt: string | null;
  createdAt: string | null;
  expiresAt: string | null;
  viewCount: number | null;
  seller: ListingSeller | null;
}

export interface ListingCursor {
  publishedAt: string;
  id: string;
}

async function rpc<T>(fn: string, body: Record<string, unknown>, revalidate: number): Promise<T | null> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error("[listings] SUPABASE_URL / SUPABASE_ANON_KEY tanımlı değil");
    return null;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
      next: { revalidate, tags: ["listings"] },
    });
    if (!res.ok) {
      console.error(`[listings] ${fn} HTTP ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (e) {
    console.error(`[listings] ${fn} failed`, e);
    return null;
  }
}

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
const strOrNull = (v: unknown): string | null => str(v) || null;

/** Uygulamanın varsayılan (stok) profil fotoğrafları gerçek fotoğraf sayılmaz. */
function realAvatar(v: unknown): string | null {
  const url = strOrNull(v);
  if (!url || /images\.unsplash\.com|pravatar|placeholder|default/i.test(url)) return null;
  return url;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeSeller(p: any): ListingSeller | null {
  if (!p || typeof p !== "object") return null;
  return {
    id: strOrNull(p.id),
    username: strOrNull(p.username),
    avatarUrl: realAvatar(p.avatar_url),
    city: strOrNull(p.city),
    rating: typeof p.rating === "number" ? p.rating : null,
    swapCount: typeof p.swap_count === "number" ? p.swap_count : 0,
    isVerified: Boolean(p.is_verified),
    memberSince: strOrNull(p.created_at),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeListing(d: any): Listing | null {
  if (!d || typeof d !== "object" || !d.listing_no) return null;

  let images: string[] = [];
  if (Array.isArray(d.listing_images)) {
    images = [...d.listing_images]
      .sort((a, b) => (Number(a?.display_order) || 0) - (Number(b?.display_order) || 0))
      .map((img) => (typeof img === "string" ? img : img?.image_url || img?.url || null))
      .filter((u): u is string => typeof u === "string" && u.trim().length > 0);
  }
  if (images.length === 0 && d.image_url) images = [str(d.image_url)];

  const specs: Record<string, string> = {};
  if (d.specs && typeof d.specs === "object" && !Array.isArray(d.specs)) {
    for (const [k, v] of Object.entries(d.specs)) {
      const val = str(v);
      if (val) specs[k] = val;
    }
  }

  return {
    id: strOrNull(d.id),
    listingNo: Number(d.listing_no),
    title: str(d.title) || "İlan",
    description: str(d.description),
    category: str(d.category),
    location: str(d.location),
    conditionName: str(d.condition_name),
    wantedItem: strOrNull(d.wanted_item),
    specs,
    images,
    imageUrl: images[0] ?? null,
    publishedAt: strOrNull(d.published_at),
    createdAt: strOrNull(d.created_at),
    expiresAt: strOrNull(d.expires_at),
    viewCount: typeof d.view_count === "number" ? d.view_count : null,
    seller: normalizeSeller(d.profiles),
  };
}

export interface ListingQuery {
  category?: string;
  city?: string;
  search?: string;
  cursor?: ListingCursor | null;
  limit?: number;
}

export interface ListingPage {
  items: Listing[];
  nextCursor: ListingCursor | null;
}

const trLower = (s: string) => s.toLocaleLowerCase("tr-TR");

/** İlanın ili, verilen il adıyla birebir aynı mı? ("Antalya, Konyaaltı" Konya sayılmaz.) */
export function isInCity(l: Pick<Listing, "location">, city: string): boolean {
  const c = parseLocation(l.location).city;
  return Boolean(c && trLower(c) === trLower(city));
}

const cursorOf = (l: Listing | undefined): ListingCursor | null =>
  l?.publishedAt && l.id ? { publishedAt: l.publishedAt, id: l.id } : null;

/**
 * Onaylı ve aktif ilanlar; en yeni önce, cursor ile sayfalı.
 *
 * Veritabanındaki şehir filtresi konum metninde parça araması yapar ("Konya" araması
 * "Antalya, Konyaaltı" ilanını da getirir). Bu yüzden şehir verildiğinde sonuçlar burada
 * il adına göre birebir süzülür; eksik kalan sayfa sonraki sayfalarla tamamlanır.
 */
export const getListings = cache(async (q: ListingQuery = {}): Promise<ListingPage> => {
  const limit = Math.min(Math.max(q.limit ?? 24, 1), 100);
  const city = q.city?.trim() || null;
  const out: Listing[] = [];
  let cursor = q.cursor ?? null;
  let exhausted = false;

  for (let round = 0; round < (city ? 5 : 1); round++) {
    const data = await rpc<unknown[]>(
      "get_public_listings_v2",
      {
        p_category: q.category || null,
        p_city: city,
        p_search: q.search?.trim() || null,
        p_limit: limit,
        p_cursor_published_at: cursor?.publishedAt ?? null,
        p_cursor_id: cursor?.id ?? null,
      },
      60
    );
    const raw = (Array.isArray(data) ? data : []).map(normalizeListing).filter((l): l is Listing => l !== null);
    out.push(...(city ? raw.filter((l) => isInCity(l, city)) : raw));
    const next = raw.length === limit ? cursorOf(raw[raw.length - 1]) : null;
    if (!next) {
      exhausted = true;
      break;
    }
    cursor = next;
    if (out.length >= limit) break;
  }

  const items = out.slice(0, limit);
  // Fazla eşleşme varsa son gösterilenden, yoksa taranan son ham kayıttan devam edilir.
  const nextCursor = out.length > limit ? cursorOf(items[items.length - 1]) : exhausted ? null : cursor;
  return { items, nextCursor };
});

/** Sitemap ve sayaçlar için tüm aktif ilanları sayfa sayfa çeker (üst sınır: 5000). */
export const getAllListings = cache(async (): Promise<Listing[]> => {
  const all: Listing[] = [];
  let cursor: ListingCursor | null = null;
  for (let i = 0; i < 50; i++) {
    const page: ListingPage = await getListings({ limit: 100, cursor });
    all.push(...page.items);
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return all;
});

export const getListingByNo = cache(async (listingNo: number): Promise<Listing | null> => {
  const data = await rpc<unknown>("get_listing_by_no", { p_listing_no: listingNo }, 300);
  return normalizeListing(data);
});

/** "?sonraki=<iso>_<uuid>" biçimindeki cursor'u çözer. */
export function parseCursor(raw: string | string[] | undefined): ListingCursor | null {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (!v) return null;
  const i = v.lastIndexOf("_");
  if (i <= 0) return null;
  const publishedAt = v.slice(0, i);
  const id = v.slice(i + 1);
  if (Number.isNaN(Date.parse(publishedAt)) || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  return { publishedAt, id };
}

/** "Her teklife açık" filtresinin adres parametresi: ?teklif=her-teklife-acik */
export const OPEN_OFFER_PARAM = { key: "teklif", value: "her-teklife-acik" } as const;

export function serializeCursor(c: ListingCursor): string {
  return `${c.publishedAt}_${c.id}`;
}

/**
 * Arama motorlarında listelenecek ilanlar: fotoğraflı olmalı ve ya yeterli açıklaması
 * ya da en az iki dolu özelliği (kutu/fatura, garanti, kozmetik durum…) bulunmalı.
 * Açıklaması boş ama özellik tablosu dolu ilanlar da gerçek bilgi içerir; hiçbir bilgisi
 * olmayan ilanlar ince içerik olmasın diye dışarıda kalır.
 */
export function isIndexable(l: Listing): boolean {
  if (l.images.length === 0) return false;
  return l.description.length >= 30 || Object.keys(l.specs).length >= 2;
}

/**
 * Şehir, ilçe ve kategori+şehir sayfalarının dizine eklenmesi için gereken en az ilan sayısı.
 * 1-2 ilanlı liste sayfaları Google'a "ince içerik" sinyali verir ve sitenin taranma
 * önceliğini düşürür; bu sayfalar noindex,follow olur ve sitemap'e girmez.
 */
export const MIN_LISTINGS_TO_INDEX = 3;

/**
 * İlçe ve kategori+şehir sayfaları için eşik. Az ilanda bu sayfalar şehir sayfasının
 * neredeyse aynısıdır (aynı ilanlar, aynı metin); Google yinelenen sayfaları dizine almaz.
 * İlan sayısı arttıkça sayfalar kendiliğinden dizine açılır.
 */
export const MIN_LISTINGS_TO_INDEX_NARROW = 10;

/**
 * Sitemap'e yalnızca kendi açıklaması dolu ilanlar girer: Google'ın tarama ilgisi önce
 * güçlü sayfalara gitsin. Diğer ilanlar noindex değildir; iç bağlantılardan bulunabilir.
 */
export function isSitemapWorthy(l: Listing): boolean {
  return isIndexable(l) && l.description.length >= 80;
}

export interface Facet {
  name: string;
  slug: string;
  count: number;
}

/** Aktif ilanlardan kategori ve şehir sayıları (iç linkleme ve indeks kararı için). */
export interface DistrictFacet extends Facet {
  city: string;
  citySlug: string;
}

export const getFacets = cache(
  async (): Promise<{ categories: Facet[]; cities: Facet[]; districts: DistrictFacet[]; total: number }> => {
  const all = await getAllListings();
  const cat = new Map<string, Facet>();
  const city = new Map<string, Facet>();
  const dist = new Map<string, DistrictFacet>();
  for (const l of all) {
    if (l.category) {
      const s = slugify(l.category);
      const f = cat.get(s) ?? { name: l.category, slug: s, count: 0 };
      f.count++;
      cat.set(s, f);
    }
    const { city: c, district: d } = parseLocation(l.location);
    if (c) {
      const s = slugify(c);
      const f = city.get(s) ?? { name: c, slug: s, count: 0 };
      f.count++;
      city.set(s, f);
      if (d) {
        const ds = slugify(d);
        const key = `${s}/${ds}`;
        const df = dist.get(key) ?? { name: d, slug: ds, city: c, citySlug: s, count: 0 };
        df.count++;
        dist.set(key, df);
      }
    }
  }
  const sort = <T extends Facet>(m: Map<string, T>) => [...m.values()].sort((a, b) => b.count - a.count);
  return { categories: sort(cat), cities: sort(city), districts: sort(dist), total: all.length };
  }
);

/** Takasçının yayındaki diğer ilanları (tüm aktif ilanlar arasından süzülür). */
export async function getListingsBySeller(sellerId: string, excludeNo?: number, limit = 8): Promise<Listing[]> {
  const all = await getAllListings();
  return all.filter((l) => l.seller?.id === sellerId && l.listingNo !== excludeNo).slice(0, limit);
}

/** En çok görüntülenen aktif ilanlar. */
export interface PublicProfile extends ListingSeller {
  activeListingsCount: number;
}

/**
 * Kullanıcı adına göre herkese açık profil. Kullanıcı adı → kimlik eşlemesi yayındaki ilanlardan
 * yapılır; yani yalnızca aktif ilanı olan kullanıcıların web profili vardır.
 */
export const getProfileByUsername = cache(
  async (username: string): Promise<{ profile: PublicProfile; listings: Listing[] } | null> => {
    const uname = username.toLocaleLowerCase("tr-TR");
    const all = await getAllListings();
    const listings = all.filter((l) => l.seller?.username?.toLocaleLowerCase("tr-TR") === uname);
    const base = listings[0]?.seller;
    if (!base?.id) return null;
    const data = await rpc<unknown>("get_public_profile", { p_user_id: base.id }, 300);
    const row = Array.isArray(data) ? data[0] : data;
    const fresh = normalizeSeller(row) ?? base;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const count = typeof (row as any)?.active_listings_count === "number" ? (row as any).active_listings_count : listings.length;
    return { profile: { ...base, ...fresh, id: base.id, activeListingsCount: count }, listings };
  }
);

export async function getMostViewed(limit = 12): Promise<Listing[]> {
  const all = await getAllListings();
  return [...all].sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0)).slice(0, limit);
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  href: string;
  external: boolean;
}

/**
 * Admin panelinden yönetilen bannerlar (mobil uygulamayla aynı kayıtlar).
 * Uygulama içi hedefler web karşılıklarına çevrilir.
 */
export const getBanners = cache(async (): Promise<Banner[]> => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/banners?select=id,title,image_url,target_type,target_value,display_order&is_active=eq.true&order=display_order.asc`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        next: { revalidate: 300, tags: ["banners"] },
      }
    );
    if (!res.ok) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: any[] = await res.json();
    return rows
      .filter((r) => typeof r?.image_url === "string" && r.image_url)
      .map((r) => {
        const target = mapBannerTarget(str(r.target_type), str(r.target_value));
        return { id: str(r.id), title: str(r.title), imageUrl: str(r.image_url), ...target };
      });
  } catch {
    return [];
  }
});

function mapBannerTarget(type: string, value: string): { href: string; external: boolean } {
  switch (type) {
    case "create_listing":
      return { href: "/indir", external: false };
    case "category":
      return { href: value ? `/kategori/${slugify(value)}` : "/ilanlar", external: false };
    case "listing":
      return /^\d{8}$/.test(value) ? { href: `/i/${value}`, external: false } : { href: "/ilanlar", external: false };
    case "url":
    case "link":
      return /^https?:\/\//.test(value) ? { href: value, external: !value.includes("takaslapp.com") } : { href: "/ilanlar", external: false };
    default:
      return { href: "/ilanlar", external: false };
  }
}

/** API ve istemci bileşenleri için hafif ilan özeti. */
export type ListingSummary = Pick<
  Listing,
  "listingNo" | "title" | "imageUrl" | "location" | "conditionName" | "wantedItem" | "publishedAt" | "createdAt"
> & { images: string[]; imageCount: number };

export function toSummary(l: Listing): ListingSummary {
  return {
    listingNo: l.listingNo,
    title: l.title,
    imageUrl: l.imageUrl,
    images: l.imageUrl ? [l.imageUrl] : [],
    imageCount: l.images.length,
    location: l.location,
    conditionName: l.conditionName,
    wantedItem: l.wantedItem,
    publishedAt: l.publishedAt,
    createdAt: l.createdAt,
  };
}
