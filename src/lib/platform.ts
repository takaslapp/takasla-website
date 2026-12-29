import { ANDROID_PACKAGE, ANDROID_RELEASED, SITE_URL } from "@/lib/site";
import { detectSource, playStoreLink } from "@/lib/store-links";

/** Ziyaretçinin telefonu; bilgisayarda null. Yalnızca tarayıcıda çağrılır. */
export function mobilePlatform(): "ios" | "android" | null {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return ANDROID_RELEASED ? "android" : null;
  return null;
}

/** Android: uygulama yüklüyse adresi uygulamada, değilse Play Store'u açar. */
export function androidIntent(path: string, campaign: string): string {
  const fallback = encodeURIComponent(playStoreLink(detectSource(), campaign));
  return `intent://${SITE_URL.replace(/^https?:\/\//, "")}${path}#Intent;scheme=https;package=${ANDROID_PACKAGE};S.browser_fallback_url=${fallback};end`;
}

/**
 * İlana teklif bağlantısı.
 * - Android: intent bağlantısı ilanı uygulamada, uygulama yoksa Play Store'u açar.
 * - iOS: Universal Link aynı alan adından dokununca uygulamayı açmaz; bu yüzden www'li kısa
 *   bağlantı kullanılır. Uygulama yoksa istek siteye ulaşır ve /i/<no>?teklif=… App Store'a yönlendirir.
 */
export function offerHref(platform: "ios" | "android", listingNo: number): string {
  return platform === "android"
    ? androidIntent(`/i/${listingNo}`, "teklif")
    : `https://www.takaslapp.com/i/${listingNo}?teklif=${encodeURIComponent(detectSource())}`;
}
