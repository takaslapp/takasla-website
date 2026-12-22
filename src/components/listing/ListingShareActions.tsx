"use client";

import { useState } from "react";
import FavoriteButton from "@/components/market/FavoriteButton";
import { absoluteUrl } from "@/lib/site";

interface ListingShareActionsProps {
  listingNo: number;
  title: string;
  wantedItem: string | null;
}

const BUTTON = "h-10 cursor-pointer rounded-lg border border-line px-3 text-sm font-medium text-ink hover:border-ink";

export default function ListingShareActions({ listingNo, title, wantedItem }: ListingShareActionsProps) {
  const [copied, setCopied] = useState(false);
  // Kısa bağlantı: uygulaması olan alıcıda ilanı uygulamada, diğerlerinde bu sayfayı açar.
  const url = absoluteUrl(`/i/${listingNo}`);
  const text = `Takasla'da bir takas ilanı: ${title}${wantedItem ? `. Karşılığında: ${wantedItem}` : ""}`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} - Takasla`, text, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // kullanıcı vazgeçti
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="flex flex-wrap gap-2">
      <FavoriteButton listingNo={listingNo} title={title} withLabel className={BUTTON} />
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 ${BUTTON}`}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="#25a55a" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200c0 1.300.9 2.500 1.100 2.700.1.2 1.900 2.900 4.500 4 1.700.7 2.300.8 3.200.6.5-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.3-.2-.5-.3z" />
        </svg>
        WhatsApp
      </a>
      <button type="button" onClick={share} className={BUTTON}>
        <span aria-live="polite">{copied ? "Bağlantı kopyalandı" : "Paylaş"}</span>
      </button>
    </div>
  );
}
