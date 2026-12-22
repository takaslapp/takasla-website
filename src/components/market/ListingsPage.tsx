import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "./SiteHeader";
import CategoryBar from "./CategoryBar";
import ListingGrid from "./ListingGrid";
import ListingFilters from "./ListingFilters";
import Breadcrumbs, { type Crumb } from "./Breadcrumbs";
import Footer from "@/components/Footer";
import type { Facet, Listing, ListingCursor } from "@/lib/listings";
import type { FilterState } from "@/lib/filter-href";
import { absoluteUrl } from "@/lib/site";
import { listingPath } from "@/lib/taxonomy";

interface RelatedGroup {
  title: string;
  links: (Facet & { href: string })[];
}

interface ListingsPageProps {
  title: string;
  intro?: string;
  crumbs: Crumb[];
  listings: Listing[];
  nextCursor: ListingCursor | null;
  nextHref?: string | null;
  basePath: string;
  params?: Record<string, string | undefined>;
  activeCategory?: string;
  query?: string;
  /** Yan bağlantılar: ör. bu kategorideki şehirler */
  related?: RelatedGroup | RelatedGroup[];
  emptyText?: string;
  empty?: { hint: string; actions: { label: string; href: string; primary?: boolean }[] };
  /** Listeyi daraltan filtre düğmeleri (ör. "Her teklife açık") */
  filters?: { label: string; href: string; active: boolean; count?: number }[];
  /** Filtre çubuğu; verilirse kategori, şehir, durum ve sıralama seçilebilir */
  filterState?: FilterState;
  /** Başlığın altındaki kısa bilgi (ör. yazım düzeltmesi) */
  note?: ReactNode;
  /** Boş sonuçta gösterilen öneriler */
  suggestions?: { title: string; listings: Listing[] };
  /** Liste altındaki bilgilendirici SEO metni (yalnızca ilk sayfada) */
  seoSections?: { heading: string; text: string }[];
}

/** Tüm liste sayfalarının (ilanlar, kategori, şehir) ortak iskeleti. */
export default function ListingsPage(p: ListingsPageProps) {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: p.title,
    itemListElement: p.listings.slice(0, 30).map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(listingPath(l)),
      name: l.title,
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader query={p.query} />
      <CategoryBar active={p.activeCategory} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {p.listings.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
        )}
        <Breadcrumbs items={p.crumbs} />
        <div className="mb-5 mt-3">
          <h1 className="text-xl font-semibold sm:text-2xl">{p.title}</h1>
          {p.intro && <p className="mt-1 max-w-3xl text-sm text-muted">{p.intro}</p>}
          {p.note && <div className="mt-2 space-y-1 text-sm">{p.note}</div>}
        </div>

        {p.filterState && <ListingFilters state={p.filterState} />}

        {(Array.isArray(p.related) ? p.related : p.related ? [p.related] : [])
          .filter((g) => g.links.length > 0)
          .map((g) => (
            <div key={g.title} className="mb-5">
              <p className="mb-2 text-sm text-muted">{g.title}</p>
              <ul className="flex flex-wrap gap-2 text-sm">
                {g.links.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="inline-block rounded-md border border-line px-2.5 py-1 hover:border-ink">
                      {r.name}
                      {r.count > 0 && <span className="text-muted"> ({r.count})</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        {p.filters && p.filters.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-sm text-muted">Filtrele</p>
            <ul className="flex flex-wrap gap-2 text-sm">
              {p.filters.map((f) => (
                <li key={f.label}>
                  <Link
                    href={f.href}
                    aria-current={f.active ? "true" : undefined}
                    rel="nofollow"
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-medium ${
                      f.active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
                    }`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
                    </svg>
                    {f.label}
                    {typeof f.count === "number" && (
                      <span className={f.active ? "text-white/70" : "text-muted"}>({f.count})</span>
                    )}
                    {f.active && (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-label="Filtreyi kaldır">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ListingGrid
          listings={p.listings}
          nextCursor={p.nextCursor}
          nextHref={p.nextHref}
          basePath={p.basePath}
          params={p.params}
          emptyText={p.emptyText}
          empty={p.empty}
        />
        {p.suggestions && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold">{p.suggestions.title}</h2>
            <ListingGrid listings={p.suggestions.listings} />
          </section>
        )}
        {p.seoSections && p.seoSections.length > 0 && (
          <section className="mt-14 grid gap-8 border-t border-line pt-8 text-[14px] leading-relaxed text-muted md:grid-cols-2">
            {p.seoSections.map((sec) => (
              <div key={sec.heading}>
                <h2 className="font-semibold text-ink">{sec.heading}</h2>
                <p className="mt-2">{sec.text}</p>
              </div>
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
