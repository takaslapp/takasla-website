import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import SiteHeader from "@/components/market/SiteHeader";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import ListingRow from "@/components/market/ListingRow";
import { StoreBadges } from "@/components/market/StoreBadges";
import ListingSlider from "@/components/listing/ListingSlider";
import ListingShareActions from "@/components/listing/ListingShareActions";
import OfferButton from "@/components/listing/OfferButton";
import OfferBar from "@/components/listing/OfferBar";
import CopyListingNo from "@/components/listing/CopyListingNo";
import Footer from "@/components/Footer";
import { TAKAS_TOPICS, matchesTopic, normalizeText, topicBySlug } from "@/lib/takas-topics";
import { HIDDEN_FROM_GOOGLE, isStrongListing } from "@/lib/google-index";
import { placeDistance } from "@/lib/geo";
import {
  getAllListings,
  getListingByNo,
  getListingsBySeller,
  isInCity,
  isIndexable,
  toSummary,
  type Listing,
} from "@/lib/listings";
import { ablativeYear, categorySlug, cityBySlug, locative, listingNoFromSlug, listingPath, parseLocation, profilePath, slugify } from "@/lib/taxonomy";
import { absoluteUrl, CONTACT_EMAIL, formatDateTR, IOS_APP_ID, relativeDateTR } from "@/lib/site";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

async function load(slug: string): Promise<Listing | null> {
  const no = listingNoFromSlug(slug);
  if (!no) return null;
  return getListingByNo(no);
}

function isExpired(l: Listing): boolean {
  return Boolean(l.expiresAt && Date.parse(l.expiresAt) < Date.now());
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const l = await load(slug);
  if (!l) return { title: "İlan bulunamadı", robots: { index: false, follow: true } };

  const { city, district } = parseLocation(l.location);
  const place = [district, city].filter(Boolean).join(", ");
  // Açıklama yoksa ilanın kendi bilgilerinden özet: durum, karşılığında istenen, ilk özellikler.
  const facts = [
    l.conditionName,
    l.wantedItem ? `Karşılığında: ${l.wantedItem}` : null,
    ...visibleSpecs(l).slice(0, 2).map(([k, v]) => `${k}: ${v}`),
  ].filter(Boolean);
  const desc = l.description
    ? `${l.description.replace(/\s+/g, " ").slice(0, 120)}${l.description.length > 120 ? "…" : ""}`
    : `${l.title} takas ilanı.${facts.length ? ` ${facts.join(". ")}.` : ""}`;
  const description = `${desc}${place ? ` ${place}.` : ""} Takasla'da takas teklifi gönder.`;
  const path = listingPath(l);

  return {
    title: `${l.title}${city ? ` - ${city}` : ""} takas ilanı`,
    description,
    alternates: { canonical: path },
    robots: !isIndexable(l) || isExpired(l) ? { index: false, follow: true } : isStrongListing(l) ? undefined : HIDDEN_FROM_GOOGLE,
    openGraph: {
      type: "website",
      url: absoluteUrl(path),
      title: l.title,
      description,
      siteName: "Takasla",
      locale: "tr_TR",
    },
    // Paylaşım görseli opengraph-image.tsx dosyasında üretilir.
    twitter: { card: "summary_large_image", title: l.title, description },
    // iOS Smart App Banner: uygulama yüklüyse "Aç" ile bu ilanın kısa bağlantısı uygulamaya iletilir.
    itunes: { appId: IOS_APP_ID, appArgument: absoluteUrl(`/i/${l.listingNo}`) },
  };
}

/** Benzerlik için anlamsız sayılan sık kelimeler (durum, miktar, bağlaç…). */
const STOP_WORDS = new Set(
  "seti set modeli model adet tane sifir temiz orjinal orijinal takas takasli kutu kutulu kutusunda icinde var yok ve ile icin cok az yeni gibi ayarinda sorunsuz calisiyor kullanilmis kullanilmistir ikinci el saat saatlik combo pro plus cihaz cihazi urun marka".split(" ")
);

/** Aynı ihtiyaca hitap eden ürün grupları (başlıkta kelime başında aranır). */
const PRODUCT_GROUPS: string[][] = [
  ["direksiyon", "joystick", "gamepad", "oyun kolu", "dualsense", "pedal", "ps4", "ps5", "playstation", "xbox", "nintendo", "konsol"],
];

function groupsOf(title: string): Set<number> {
  const n = normalizeText(title);
  return new Set(PRODUCT_GROUPS.flatMap((g, i) => (g.some((w) => n.includes(` ${w}`)) ? [i] : [])));
}

/** Başlıktaki anlamlı kelimeler (en az 3 harf, salt sayı değil). */
function titleTokens(title: string): Set<string> {
  return new Set(
    normalizeText(title)
      .trim()
      .split(" ")
      .filter((w) => w.length >= 3 && !/^\d+$/.test(w) && !STOP_WORDS.has(w))
  );
}

/** Pil sağlığı yalnızca pilli cihazlarda anlamlı. */
const BATTERY_TOPICS = ["telefon", "iphone", "tablet", "laptop", "macbook", "bilgisayar", "akilli-saat", "kulaklik"]
  .map((s) => topicBySlug(s))
  .filter((t): t is NonNullable<typeof t> => Boolean(t));

/**
 * Uygulamadaki ortak alanlar bazı ilanlarda ürünle ilgisiz kalabiliyor (ör. projeksiyon
 * ilanında "Pil Sağlığı"). Veri değiştirilmez; yalnızca gösterimde gizlenir ve
 * "(Telefon / Tablet / Laptop)" gibi açıklama ekleri başlıktan kaldırılır.
 */
function visibleSpecs(l: Listing): [string, string][] {
  const out: [string, string][] = [];
  for (const [key, value] of Object.entries(l.specs)) {
    if (key.toLocaleLowerCase("tr-TR").startsWith("pil sağlığı") && !BATTERY_TOPICS.some((t) => matchesTopic(l.title, t))) continue;
    out.push([key.replace(/\s*\([^)]*\)\s*$/, "") || key, value]);
  }
  return out;
}

function memberSince(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
}

export default async function IlanPage({ params }: { params: Params }) {
  const { slug } = await params;
  const l = await load(slug);
  if (!l) notFound();

  // Başlık değiştiyse ya da eski/eksik slug ile gelindiyse kalıcı olarak doğru adrese yönlendir.
  const path = listingPath(l);
  if (`/ilan/${slug}` !== path) permanentRedirect(path);

  const { city, district } = parseLocation(l.location);
  const cityInfo = city ? cityBySlug(slugify(city)) : undefined;
  const catSlug = l.category ? categorySlug(l.category) : null;
  const expired = isExpired(l);
  const seller = l.seller;

  const [sellerOthers, all] = await Promise.all([
    seller?.id ? getListingsBySeller(seller.id, l.listingNo, 10) : Promise.resolve([]),
    getAllListings(),
  ]);
  const shown = new Set([l.listingNo, ...sellerOthers.map((x) => x.listingNo)]);

  // Benzer ilanlar: yalnızca gerçekten ilgili ürünler (başlıkta ortak kelime ya da aynı ürün
  // konusu). Kategori tek başına yetmez: "Elektronik" içinde direksiyon seti ile fırın benzer değil.
  // Eşit ilgide yakın olan önce gelir (takas yüz yüze).
  const myTokens = titleTokens(l.title);
  const myTopics = new Set(TAKAS_TOPICS.filter((t) => matchesTopic(l.title, t)).map((t) => t.slug));
  const myGroups = groupsOf(l.title);
  const similar = all
    .filter((x) => !shown.has(x.listingNo))
    .map((x, i) => {
      const common = [...titleTokens(x.title)].filter((w) => myTokens.has(w)).length;
      const topic = TAKAS_TOPICS.some((t) => myTopics.has(t.slug) && matchesTopic(x.title, t));
      const group = [...groupsOf(x.title)].some((g) => myGroups.has(g));
      const score = common * 3 + (topic ? 2 : 0) + (group ? 1 : 0);
      return { x, i, score: score > 0 && x.category === l.category ? score + 0.5 : score, d: placeDistance(l.location, x.location) };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.d - b.d || a.i - b.i)
    .slice(0, 10)
    .map((s) => s.x);
  for (const x of similar) shown.add(x.listingNo);

  // Aynı ildeki diğer ilanlar: "benzer" diye sunulmaz, kendi başlığıyla ayrı gösterilir.
  const cityOthers = city ? all.filter((x) => !shown.has(x.listingNo) && isInCity(x, city)).slice(0, 10) : [];

  const details: [string, ReactNode][] = [
    ["İlan no", <CopyListingNo key="no" value={String(l.listingNo)} />],
    ...(l.conditionName ? ([["Durumu", l.conditionName]] as [string, string][]) : []),
    ...(l.category ? ([["Kategori", l.category]] as [string, string][]) : []),
    ...(l.location ? ([["Konum", [district, city].filter(Boolean).join(", ")]] as [string, string][]) : []),
    ...visibleSpecs(l),
  ];
  // Ürün sayfalarına iç bağlantı: ilanın kendisi ve karşılığında istenen ürün
  const topicLinks = [
    ...TAKAS_TOPICS.filter((t) => matchesTopic(l.title, t)).map((t) => ({
      href: `/takas/${t.slug}`,
      label: `${t.name} takas ilanları`,
    })),
    ...TAKAS_TOPICS.filter((t) => !matchesTopic(l.title, t) && matchesTopic(l.wantedItem, t)).map((t) => ({
      href: `/takas/${t.slug}`,
      label: `${t.name} ile takas`,
    })),
  ].slice(0, 4);
  const published = formatDateTR(l.publishedAt || l.createdAt);
  const ago = relativeDateTR(l.publishedAt || l.createdAt);

  const reportHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`İlan şikâyeti: ${l.listingNo}`)}&body=${encodeURIComponent(
    `İlan: ${absoluteUrl(path)}\n\nSorun nedir?\n`,
  )}`;

  const crumbs = [
    { name: "İlanlar", href: "/ilanlar" },
    ...(l.category && catSlug ? [{ name: l.category, href: `/kategori/${catSlug}` }] : []),
    ...(catSlug && cityInfo ? [{ name: cityInfo.name, href: `/kategori/${catSlug}/${cityInfo.slug}` }] : []),
    { name: l.title, href: path },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-4">
        <Breadcrumbs items={crumbs} />

        {expired && (
          <p className="mt-4 rounded-lg bg-surface p-3 text-sm">
            Bu ilanın yayın süresi doldu. Benzer ilanlara aşağıdan göz atabilirsin.
          </p>
        )}

        <div className="mt-4 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Mobil sıra: galeri → başlık/takas paneli → bilgiler. Masaüstünde panel sağda sabit. */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <ListingSlider images={l.images} title={l.title} />
          </div>

          <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <h1 className="text-xl font-semibold leading-snug sm:text-2xl">{l.title}</h1>
            <p className="mt-2 text-sm text-muted">
              {[district && city ? `${district}, ${city}` : city, ago].filter(Boolean).join(" · ")}
            </p>

            {l.wantedItem && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-sm text-muted">Karşılığında aradığı</p>
                <p className="mt-1 text-base font-medium">{l.wantedItem}</p>
              </div>
            )}

            <div className="mt-5 rounded-xl border border-line p-4">
              <p className="font-medium">Bu ilana takas teklif et</p>
              <p className="mt-1 text-sm text-muted">
                Teklif göndermek ve takasçıyla yazışmak için ilanı Takasla uygulamasında aç.
              </p>
              <div className="mt-3">
                <OfferButton
                  listingNo={l.listingNo}
                  place="kutu"
                  className="flex h-12 items-center justify-center rounded-lg bg-brand px-6 text-base font-semibold text-brand-ink hover:brightness-95 lg:hidden"
                >
                  Uygulamada teklif ver
                </OfferButton>
                <StoreBadges height={44} className="hidden lg:flex" />
              </div>
            </div>

            {seller?.username && (
              <Link
                href={profilePath(seller.username)}
                className="group mt-5 flex items-center gap-3 border-t border-line pt-5"
              >
                <img
                  src={seller.avatarUrl || "/images/takasla-icon.jpg"}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded-full border border-line object-cover"
                />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="flex items-center gap-1.5 font-medium group-hover:underline">
                    @{seller.username}
                    {seller.isVerified && (
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-label="Doğrulanmış hesap" role="img">
                        <circle cx="12" cy="12" r="10" fill="#2f6b12" />
                        <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </p>
                  <p className="text-muted">
                    {[
                      memberSince(seller.memberSince) ? `${ablativeYear(memberSince(seller.memberSince)!)} beri üye` : null,
                      seller.swapCount > 0 ? `${seller.swapCount} takas` : null,
                      seller.rating ? `${seller.rating.toFixed(1)} puan` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Takasla üyesi"}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-link">Profili gör</span>
              </Link>
            )}

            <div className="mt-5 border-t border-line pt-4">
              <ListingShareActions listingNo={l.listingNo} title={l.title} wantedItem={l.wantedItem} />
              {published && <p className="mt-2 text-xs text-muted">Yayın tarihi: {published}</p>}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-muted">
              Ürünü yüz yüze, kalabalık bir yerde kontrol ederek takas et. Takasla ödeme almaz ve kargo yapmaz; kapora
              veya ön ödeme isteyenlere itibar etme.{" "}
              <Link href="/topluluk-kurallari" className="underline">
                Güvenli takas
              </Link>
            </p>

            <details className="mt-3 text-xs text-muted">
              <summary className="cursor-pointer list-none underline [&::-webkit-details-marker]:hidden">Bu ilanı bildir</summary>
              <p className="mt-2 leading-relaxed">
                İlan kurallara aykırıysa, sahte ürün ya da dolandırıcılık şüphesi varsa bize yaz: {CONTACT_EMAIL} (ilan no{" "}
                {l.listingNo}). Uygulamadaki şikâyet aracını da kullanabilirsin.
              </p>
              <a href={reportHref} className="mt-2 inline-flex h-9 items-center rounded-lg border border-line px-3 font-medium text-ink hover:border-ink">
                E-posta ile bildir
              </a>
            </details>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <section className="lg:mt-2">
              <h2 className="mb-3 text-base font-semibold">İlan bilgileri</h2>
              <dl className="grid border-t border-line text-sm sm:grid-cols-2 sm:gap-x-8">
                {details.map(([k, v]) => (
                  <div key={k} className="flex min-h-11 items-center justify-between gap-4 border-b border-line py-2">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {l.description && (
              <section className="mt-8">
                <h2 className="mb-3 text-base font-semibold">Açıklama</h2>
                <p className="whitespace-pre-line text-[15px] leading-relaxed">{l.description}</p>
              </section>
            )}

            {topicLinks.length > 0 && (
              <nav className="mt-8" aria-label="İlgili takaslar">
                <h2 className="mb-3 text-base font-semibold">İlgili takaslar</h2>
                <ul className="flex flex-wrap gap-2 text-sm">
                  {topicLinks.map((t) => (
                    <li key={t.href + t.label}>
                      <Link href={t.href} className="inline-block rounded-md border border-line px-2.5 py-1 hover:border-ink">
                        {t.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </main>

      <div className="pb-12">
        <ListingRow
          title={seller?.username ? `@${seller.username} kullanıcısının diğer ilanları` : "Takasçının diğer ilanları"}
          listings={sellerOthers.map(toSummary)}
          moreHref={seller?.username ? profilePath(seller.username) : undefined}
          moreLabel="Profile git"
        />
        <ListingRow
          title="Benzer ilanlar"
          listings={similar.map(toSummary)}
          moreHref={catSlug ? `/kategori/${catSlug}` : "/ilanlar"}
        />
        {city && (
          <ListingRow
            title={`${locative(city)} diğer ilanlar`}
            listings={cityOthers.map(toSummary)}
            moreHref={cityInfo ? `/sehir/${cityInfo.slug}` : undefined}
          />
        )}
      </div>

      <Footer />
      {!expired && <OfferBar listingNo={l.listingNo} title={l.title} wantedItem={l.wantedItem} />}
    </div>
  );
}
