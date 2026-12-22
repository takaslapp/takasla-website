import Link from "next/link";
import ListingCard, { type CardListing } from "./ListingCard";

interface Props {
  title: string;
  subtitle?: string;
  listings: CardListing[];
  moreHref?: string;
  moreLabel?: string;
  /** Birden fazla bağlantı gerekiyorsa moreHref yerine */
  links?: { href: string; label: string }[];
}

/** Yatay kaydırılan ilan şeridi (ör. en çok görüntülenenler). */
export default function ListingRow({ title, subtitle, listings, moreHref, moreLabel = "Tümünü gör", links }: Props) {
  if (listings.length === 0) return null;
  const more = links ?? (moreHref ? [{ href: moreHref, label: moreLabel }] : []);
  return (
    <section className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {more.length > 0 && (
          <p className="flex shrink-0 flex-col items-end gap-1 text-sm sm:flex-row sm:gap-4">
            {more.map((l) => (
              <Link key={l.href} href={l.href} className="text-link underline">
                {l.label}
              </Link>
            ))}
          </p>
        )}
      </div>
      <ul className="relative flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {listings.map((l) => (
          <li key={l.listingNo} className="flex w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[18.5%] xl:w-[15.6%]">
            <ListingCard listing={l} />
          </li>
        ))}
      </ul>
    </section>
  );
}
