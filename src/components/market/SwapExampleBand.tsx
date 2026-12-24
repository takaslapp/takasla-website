import Link from "next/link";
import SwapForm from "./SwapForm";

/**
 * Ana sayfanın ortasındaki tanıtım ve takas eşleştirici.
 */
export default function SwapExampleBand() {
  return (
    <section className="mt-12 bg-surface" aria-labelledby="takasla-farki">
      <div className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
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
      </div>
    </section>
  );
}
