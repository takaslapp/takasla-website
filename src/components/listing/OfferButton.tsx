"use client";

import { useSyncExternalStore } from "react";
import { mobilePlatform, offerHref } from "@/lib/platform";

const noop = () => () => {};

interface Props {
  listingNo: number;
  /** Ölçümde düğmenin yeri: "kutu" ya da "cubuk" */
  place: string;
  className: string;
  children: React.ReactNode;
}

/**
 * Telefona uygun tek teklif düğmesi. Sunucudan /indir bağlantısıyla gelir (JavaScript yüklenmeden de
 * çalışır); tarayıcıda ilanı doğrudan uygulamada, uygulama yoksa doğru mağazada açan bağlantıya döner.
 */
export default function OfferButton({ listingNo, place, className, children }: Props) {
  const href = useSyncExternalStore(
    noop,
    () => {
      const platform = mobilePlatform();
      return platform ? offerHref(platform, listingNo) : "/indir";
    },
    () => "/indir",
  );
  return (
    <a href={href} rel="noopener" data-olay="teklif_ver" data-yer={place} className={className}>
      {children}
    </a>
  );
}
