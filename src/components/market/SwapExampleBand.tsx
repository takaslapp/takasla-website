import Link from "next/link";
import Image from "next/image";
import type { Listing } from "@/lib/listings";
import { listingPath, parseLocation } from "@/lib/taxonomy";
import SwapForm from "./SwapForm";

/**
 * Ana sayfanın ortasındaki tanıtım: solda eşleştirici, sağda gerçek bir ilan. Fotoğrafın üstündeki
 * etiket fiyat etiketi gibidir ama fiyat yerine istenen eşya yazar. Bu bir takas isteğidir,
 * tamamlanmış takas gibi sunulmaz.
 */
export default function SwapExampleBand({ sample }: { sample: Listing | null }) {
  const loc = sample ? parseLocation(sample.location) : null;
  const place = loc ? [loc.district, loc.city].filter(Boolean).join(", ") : "";

  return (
    <section className="mt-12 bg-surface" aria-labelledby="takasla-farki">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:py-14">
        <div className="min-w-0">
          <h2 id="takasla-farki" className="max-w-xl text-balance text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] text-[#034332] sm:text-[38px]">
            Kullanmadığını ver, ihtiyacın olanı al.
          </h2>
          <p className="mb-6 mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
            Elindekini ve istediğini yaz. İki tarafın da isteğine uyan ilanları önce gösterelim.
          </p>
          <SwapForm />
          <p className="mt-5 text-sm text-muted">
            Aradığın yoksa{" "}
            <a href="/indir" className="font-medium text-ink underline underline-offset-2 hover:text-link">
              ilanını ver
            </a>
            , teklifler sana gelsin.{" "}
            <Link href="/nasil-calisir" className="text-ink underline underline-offset-2 hover:text-link">
              Nasıl çalışır?
            </Link>
          </p>
        </div>

        {sample?.imageUrl && (
          <figure className="w-full max-w-[400px]">
            <Link
              href={listingPath(sample)}
              className="group relative block pb-7"
              aria-label={`Örnek ilan: ${sample.title}, karşılığında ${sample.wantedItem}`}
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-line">
                <Image src={sample.imageUrl} alt="" fill sizes="(min-width: 440px) 400px, 92vw" className="object-cover" />
              </span>
              <span className="absolute bottom-0 left-5 max-w-[calc(100%-2.5rem)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.18)]">
                <span className="flex items-center gap-3 bg-white py-3 pl-7 pr-5 text-ink [clip-path:polygon(18px_0,100%_0,100%_100%,18px_100%,0_50%)]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-line" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-xs text-muted">Karşılığında</span>
                    <span className="block truncate text-lg font-semibold leading-tight">{sample.wantedItem}</span>
                  </span>
                </span>
              </span>
            </Link>
            <figcaption className="mt-3 text-[13px] text-muted">
              {sample.title}
              {place && `, ${place}`}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
