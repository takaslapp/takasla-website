"use client";

import { useEffect } from "react";

/**
 * SSS'nin en üstündeki kısa yollar: ilgili soruyu açar ve oraya kaydırır.
 * Adres #soru-id ile açılırsa (paylaşılan bağlantı) o soru da açık gelir.
 */
export default function FaqQuickLinks({ links }: { links: { id: string; label: string }[] }) {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) el.open = true;
  }, []);

  return (
    <div className="mt-5 max-w-3xl rounded-lg bg-surface px-4 py-3">
      <p className="text-sm text-muted">En çok sorulanlar</p>
      <ul className="mt-1.5 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-5">
        {links.map((l) => (
          <li key={l.id}>
            <a
              href={`#${l.id}`}
              onClick={() => {
                const el = document.getElementById(l.id);
                if (el instanceof HTMLDetailsElement) el.open = true;
              }}
              className="text-[15px] font-medium text-link underline underline-offset-2"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
