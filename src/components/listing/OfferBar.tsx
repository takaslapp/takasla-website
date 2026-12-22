"use client";

import { useSyncExternalStore } from "react";
import FavoriteButton from "@/components/market/FavoriteButton";
import { androidIntent, mobilePlatform } from "@/lib/platform";
import { detectSource } from "@/lib/store-links";

function subscribe(cb: () => void) {
  window.addEventListener("takasla-consent", cb);
  return () => window.removeEventListener("takasla-consent", cb);
}

/** Çerez bandı kapanana kadar beklenir: iki bant üst üste binmesin. */
function read(): "ios" | "android" | null {
  try {
    if (!localStorage.getItem("takasla_cookie_consent")) return null;
  } catch {}
  return mobilePlatform();
}

interface Props {
  listingNo: number;
  title: string;
  wantedItem: string | null;
}

/**
 * Telefonda ekranın altında sabit duran "Teklif ver" düğmesi.
 * - Android: intent bağlantısı ilanı uygulamada, uygulama yoksa Play Store'u açar.
 * - iOS: Universal Link aynı alan adından dokununca uygulamayı açmaz; bu yüzden www'li kısa
 *   bağlantı kullanılır. Uygulama yoksa istek siteye ulaşır ve /i/<no>?teklif=… App Store'a yönlendirir.
 */
export default function OfferBar({ listingNo, title, wantedItem }: Props) {
  const platform = useSyncExternalStore(subscribe, read, () => null);
  if (!platform) return null;

  const href =
    platform === "android"
      ? androidIntent(`/i/${listingNo}`, "teklif")
      : `https://www.takaslapp.com/i/${listingNo}?teklif=${encodeURIComponent(detectSource())}`;

  return (
    <>
      {/* Sabit çubuk sayfa sonundaki içeriği örtmesin */}
      <div className="h-[72px] lg:hidden" aria-hidden="true" />
      <aside
        aria-label="Teklif ver"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <FavoriteButton listingNo={listingNo} title={title} className="h-12 w-12 shrink-0 rounded-lg border border-line" />
          {wantedItem && (
            <p className="min-w-0 flex-1 text-xs leading-tight text-muted">
              Karşılığında
              <span className="mt-0.5 block truncate text-sm font-medium text-ink">{wantedItem}</span>
            </p>
          )}
          <a
            href={href}
            rel="noopener"
            className={`inline-flex h-12 items-center justify-center rounded-lg bg-brand px-6 text-base font-semibold text-brand-ink ${wantedItem ? "shrink-0" : "flex-1"}`}
          >
            Teklif ver
          </a>
        </div>
      </aside>
    </>
  );
}
