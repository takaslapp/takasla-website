import type { Metadata } from "next";
import BultenPage, { BULTEN_BUTTON } from "@/components/footer/BultenPage";
import { BULTEN_RESULTS } from "@/lib/bulten-result";
import { readToken } from "@/lib/bulten";

export const metadata: Metadata = {
  title: "Bültenden ayrıl",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function BultenAyrilPage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const { t } = await searchParams;
  if (!readToken("ayril", t)) return <BultenPage {...BULTEN_RESULTS.gecersiz} />;
  return (
    <BultenPage title="Bültenden ayrıl" text="Ayrılırsan Takasla'dan bülten e-postası almazsın. Uygulama hesabın bundan etkilenmez.">
      <form action="/api/bulten/ayril" method="post">
        <input type="hidden" name="t" value={t as string} />
        <button type="submit" className={`${BULTEN_BUTTON} bg-ink text-white hover:bg-black`}>
          Bültenden ayrıl
        </button>
      </form>
    </BultenPage>
  );
}
