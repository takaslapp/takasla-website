import type { Metadata } from "next";
import BultenPage, { BULTEN_BUTTON } from "@/components/footer/BultenPage";
import { BULTEN_RESULTS } from "@/lib/bulten-result";
import { readToken } from "@/lib/bulten";

export const metadata: Metadata = {
  title: "Bülten kaydını onayla",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function BultenOnayPage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const { t } = await searchParams;
  if (!readToken("onay", t)) return <BultenPage {...BULTEN_RESULTS.gecersiz} />;
  return (
    <BultenPage title="Bülten kaydını onayla" text="Düğmeye dokununca kaydın tamamlanır. İstediğin an tek dokunuşla ayrılabilirsin.">
      <form action="/api/bulten/onay" method="post">
        <input type="hidden" name="t" value={t as string} />
        <button type="submit" className={`${BULTEN_BUTTON} bg-brand text-brand-ink hover:brightness-95`}>
          Kaydımı onayla
        </button>
      </form>
    </BultenPage>
  );
}
