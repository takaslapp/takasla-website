import Link from "next/link";
import Image from "next/image";
import type { Listing } from "@/lib/listings";
import { listingPath, parseLocation } from "@/lib/taxonomy";

/**
 * Ana sayfanın ortasındaki tanıtım bandı: ilanlara göz atan ziyaretçiye Takasla'nın farkını tek
 * bir gerçek ilanla anlatır ("İlanda" ⇄ "Karşılığında"). Bu bir takas isteğidir, tamamlanmış
 * takas gibi sunulmaz. Alçak tutulur; ilan şeritlerinin arasında bir nefes, reklam değil.
 */
export default function SwapExampleBand({ sample }: { sample: Listing | null }) {
  const loc = sample ? parseLocation(sample.location) : null;
  const place = loc ? [loc.district, loc.city].filter(Boolean).join(", ") : "";

  return (
    <section className="mx-auto max-w-6xl px-4 pt-10" aria-labelledby="takasla-farki">
      <div className="grid items-center gap-6 rounded-2xl bg-[#034332] px-5 py-6 text-[#f4f1ea] sm:px-8 sm:py-7 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
        <div>
          <p className="text-[13px] font-medium text-[#8EEA01]">Parayla değil, Takasla.</p>
          <h2 id="takasla-farki" className="mt-1.5 text-[20px] font-semibold leading-snug sm:text-[24px]">
            Kullanmadığını ver, ihtiyacın olanı al.
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#f4f1ea]/75">
            Eşyanı ilana koy, karşılığında ne istediğini yaz; teklifler sana gelsin.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href="/indir"
              className="inline-flex h-10 items-center rounded-lg bg-[#8EEA01] px-4 text-sm font-semibold text-[#034332] hover:brightness-95"
            >
              İlanını ver
            </a>
            <Link
              href="/nasil-calisir"
              className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium text-[#f4f1ea]/85 underline-offset-4 hover:text-[#f4f1ea] hover:underline"
            >
              Nasıl çalışır?
            </Link>
          </div>
        </div>

        {sample?.imageUrl && (
          <figure className="md:w-[360px]">
            <Link
              href={listingPath(sample)}
              className="group flex items-center gap-4 rounded-xl bg-white p-2.5 pr-4 text-ink"
              aria-label={`Örnek ilan: ${sample.title}, karşılığında ${sample.wantedItem}`}
            >
              <span className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-surface">
                <Image src={sample.imageUrl} alt="" fill sizes="88px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] uppercase tracking-wide text-muted">İlanda</span>
                <span className="block truncate text-sm font-semibold group-hover:underline">{sample.title}</span>
                <span className="my-1.5 flex items-center gap-2" aria-hidden="true">
                  <span className="h-px flex-1 bg-line" />
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-link">
                    <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
                  </svg>
                  <span className="h-px flex-1 bg-line" />
                </span>
                <span className="block text-[11px] uppercase tracking-wide text-muted">Karşılığında</span>
                <span className="block truncate text-sm font-semibold text-link">{sample.wantedItem}</span>
              </span>
            </Link>
            <figcaption className="mt-2 text-center text-xs text-[#f4f1ea]/60">
              Gerçek bir ilan{place && ` · ${place}`}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
