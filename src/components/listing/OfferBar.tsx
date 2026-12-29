"use client";

import { useSyncExternalStore } from "react";
import FavoriteButton from "@/components/market/FavoriteButton";
import OfferButton from "./OfferButton";
import { mobilePlatform } from "@/lib/platform";

const noop = () => () => {};

interface Props {
  listingNo: number;
  title: string;
  wantedItem: string | null;
}

/**
 * Telefonda ekranın altında sabit duran "Teklif ver" düğmesi.
 * Çerez bandı açıkken onun hemen üstünde durur (--cerez-bandi: bandın yüksekliği, bkz. CookieBanner).
 */
export default function OfferBar({ listingNo, title, wantedItem }: Props) {
  const platform = useSyncExternalStore(noop, mobilePlatform, () => null);
  if (!platform) return null;

  return (
    <>
      {/* Sabit çubuk sayfa sonundaki içeriği örtmesin */}
      <div className="h-[72px] lg:hidden" aria-hidden="true" />
      <aside
        aria-label="Teklif ver"
        style={{ bottom: "var(--cerez-bandi, 0px)" }}
        className="fixed inset-x-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <FavoriteButton listingNo={listingNo} title={title} className="h-12 w-12 shrink-0 rounded-lg border border-line" />
          {wantedItem && (
            <p className="min-w-0 flex-1 text-xs leading-tight text-muted">
              Karşılığında
              <span className="mt-0.5 block truncate text-sm font-medium text-ink">{wantedItem}</span>
            </p>
          )}
          <OfferButton
            listingNo={listingNo}
            place="cubuk"
            className={`inline-flex h-12 items-center justify-center rounded-lg bg-brand px-6 text-base font-semibold text-brand-ink ${wantedItem ? "shrink-0" : "flex-1"}`}
          >
            Teklif ver
          </OfferButton>
        </div>
      </aside>
    </>
  );
}
