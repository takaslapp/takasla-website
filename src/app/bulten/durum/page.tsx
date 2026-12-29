import type { Metadata } from "next";
import Link from "next/link";
import BultenPage, { BULTEN_BUTTON } from "@/components/footer/BultenPage";
import { BULTEN_RESULTS, type BultenResult } from "@/lib/bulten-result";

export const metadata: Metadata = { title: "Bülten", robots: { index: false, follow: false } };

export default async function BultenDurumPage({ searchParams }: { searchParams: Promise<{ s?: string | string[] }> }) {
  const { s } = await searchParams;
  const result = typeof s === "string" && Object.hasOwn(BULTEN_RESULTS, s) ? (s as BultenResult) : "gecersiz";
  return (
    <BultenPage {...BULTEN_RESULTS[result]}>
      <Link href="/ilanlar" className={`${BULTEN_BUTTON} bg-brand text-brand-ink hover:brightness-95`}>
        İlanlara göz at
      </Link>
    </BultenPage>
  );
}
