import Link from "next/link";
import type { Listing } from "@/lib/listings";
import { listingPath, parseLocation } from "@/lib/taxonomy";
import CardImage from "./CardImage";

function Side({ listing }: { listing: Listing }) {
  const { city, district } = parseLocation(listing.location);
  return (
    <Link href={listingPath(listing)} className="group flex min-w-0 flex-1 flex-col">
      <span className="relative block aspect-square overflow-hidden bg-surface">
        <CardImage
          src={listing.imageUrl!}
          alt={listing.title}
          fill
          sizes="(min-width: 1024px) 142px, 150px"
          className="object-cover"
        />
      </span>
      <span className="flex flex-1 flex-col p-2.5">
        <span className="line-clamp-2 text-[13px] font-medium leading-snug group-hover:underline">{listing.title}</span>
        <span className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted">
          İstediği: <span className="font-medium text-link">{listing.wantedItem}</span>
        </span>
        <span className="mt-auto truncate pt-2 text-xs text-muted">{city || district}</span>
      </span>
    </Link>
  );
}

/** Birbirinin istediğini veren ilanlar. Yapılmış takas değildir; metin bunu öyle anlatmaz. */
export default function MutualPairs({ pairs }: { pairs: [Listing, Listing][] }) {
  if (pairs.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10" aria-labelledby="karsilikli">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="karsilikli" className="text-lg font-semibold">
            Birbirini arayan ilanlar
          </h2>
          <p className="text-sm text-muted">Biri diğerinin istediğini veriyor. Seninki de burada olabilir.</p>
        </div>
        <Link href="/eslestir" className="shrink-0 text-sm text-link underline">
          Eşini bul
        </Link>
      </div>
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:px-0">
        {pairs.map(([a, b]) => (
          <li
            key={a.listingNo}
            className="relative flex w-[290px] shrink-0 snap-start overflow-hidden rounded-xl border border-line bg-white [&>a:first-child]:border-r [&>a:first-child]:border-line lg:w-[calc((100%-2.25rem)/4)]"
          >
            <Side listing={a} />
            <Side listing={b} />
            {/* Fotoğraflar kare: ortası, kart genişliğinin dörtte biri kadar aşağıda */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 flex w-1/2 -translate-x-1/2 items-center justify-center pt-[25%]"
            >
              <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.2)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
                </svg>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
