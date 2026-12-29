import type { ReactNode } from "react";
import SiteHeader from "@/components/market/SiteHeader";
import Footer from "@/components/Footer";

/** Bülten onay, ayrılma ve sonuç sayfalarının ortak düzeni. */
export default function BultenPage({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{text}</p>
        {children && <div className="mt-7">{children}</div>}
      </main>
      <Footer />
    </div>
  );
}

export const BULTEN_BUTTON = "inline-flex h-12 items-center rounded-full px-7 text-base font-semibold";
