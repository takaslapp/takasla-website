import Link from "next/link";
import type { Listing, ListingCursor } from "@/lib/listings";
import { serializeCursor } from "@/lib/listings";
import ListingCard from "./ListingCard";
import { parseLocation, slugify } from "@/lib/taxonomy";

interface ListingGridProps {
  listings: Listing[];
  /** Sonraki sayfa için temel yol ve mevcut sorgu parametreleri */
  nextCursor?: ListingCursor | null;
  /** Hazır sonraki sayfa adresi (filtreli listeler) */
  nextHref?: string | null;
  basePath?: string;
  params?: Record<string, string | undefined>;
  emptyText?: string;
  /** Boş listede açıklama ve çıkışlar. Verilmezse arama sonucu varsayılır. */
  empty?: { hint: string; actions: { label: string; href: string; primary?: boolean }[] };
}

export default function ListingGrid({ listings, nextCursor, nextHref: readyNextHref = null, basePath, params = {}, emptyText, empty }: ListingGridProps) {
  if (listings.length === 0) {
    const actions = empty?.actions ?? [{ label: "Tüm ilanları gör", href: "/ilanlar" }];
    return (
      <div className="rounded-lg border border-dashed border-line px-6 py-14 text-center">
        <p className="font-medium">{emptyText || "Bu aramaya uygun ilan bulunamadı."}</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          {empty?.hint ?? "Farklı bir kelime deneyebilir veya tüm ilanlara göz atabilirsin."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {actions.map((a) =>
            a.primary ? (
              <a
                key={a.href}
                href={a.href}
                className="inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black"
              >
                {a.label}
              </a>
            ) : (
              <Link
                key={a.href}
                href={a.href}
                className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-medium hover:border-ink"
              >
                {a.label}
              </Link>
            ),
          )}
        </div>
      </div>
    );
  }

  let nextHref = readyNextHref;
  if (nextCursor && basePath) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    sp.set("sonraki", serializeCursor(nextCursor));
    nextHref = `${basePath}?${sp.toString()}`;
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
        {listings.map((l, i) => (
          <li key={l.listingNo} className="flex" data-city={slugify(parseLocation(l.location).city ?? "")}>
            <ListingCard listing={l} priority={i < 4} />
          </li>
        ))}
      </ul>
      {nextHref && (
        <div className="mt-8 text-center">
          <Link
            href={nextHref}
            rel="next"
            className="inline-flex h-10 items-center rounded-lg border border-line px-5 text-sm font-medium hover:border-ink"
          >
            Daha fazla ilan
          </Link>
        </div>
      )}
    </>
  );
}
