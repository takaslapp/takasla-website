import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";

/** App Store Connect sağlayıcı kimliği (kampanya bağlantılarında herkese açık görünür, gizli değildir). */
const APPLE_PROVIDER_ID = "129425859";

/**
 * Kaynak etiketli mağaza bağlantıları. Çerez kullanmaz; etiketler yalnızca mağaza URL'sinde taşınır.
 * - App Store: App Store Connect > Analytics > Campaigns (ct = kaynak)
 * - Google Play: yükleme yönlendiricisi olarak uygulamanın Analytics mülküne düşer (utm_*)
 */
export function appStoreLink(source = "site"): string {
  const url = new URL(APP_STORE_URL);
  url.searchParams.set("pt", APPLE_PROVIDER_ID);
  url.searchParams.set("ct", source);
  url.searchParams.set("mt", "8");
  return url.toString();
}

export function playStoreLink(source = "site", campaign = "site"): string {
  const referrer = new URLSearchParams({ utm_source: source, utm_medium: "web", utm_campaign: campaign });
  const url = new URL(PLAY_STORE_URL);
  url.searchParams.set("referrer", referrer.toString());
  return url.toString();
}

const KNOWN_SOURCES: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)facebook\.com$/, "facebook"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "x"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)chatgpt\.com$/, "chatgpt"],
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)yandex\.[a-z.]+$/, "yandex"],
  [/(^|\.)bing\.com$/, "bing"],
];

const clean = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);

/**
 * Ziyaretçinin siteye nereden geldiği (yalnızca tarayıcıda çağrılır).
 * Sıra: bağlantıdaki utm_source, uygulama içi tarayıcı, yönlendiren site. Hiçbiri yoksa "site".
 */
export function detectSource(): string {
  const utm = clean(new URLSearchParams(window.location.search).get("utm_source") ?? "");
  if (utm) return utm === "ig" ? "instagram" : utm === "fb" ? "facebook" : utm;

  const ua = navigator.userAgent;
  if (/Instagram/.test(ua)) return "instagram";
  if (/FBAN|FBAV/.test(ua)) return "facebook";

  try {
    const host = new URL(document.referrer).hostname;
    if (host && host !== window.location.hostname && !/(^|\.)takaslapp\.com$/.test(host)) {
      return KNOWN_SOURCES.find(([re]) => re.test(host))?.[1] ?? (clean(host.replace(/^www\./, "")) || "site");
    }
  } catch {} // yönlendiren yok
  return "site";
}
