import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/market/SiteHeader";
import CategoryBar from "@/components/market/CategoryBar";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import Footer from "@/components/Footer";
import { CATEGORY_LIST } from "@/lib/taxonomy";
import { TAKAS_TOPICS } from "@/lib/takas-topics";
import { getTopicCounts } from "@/lib/takas-data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Ne Takas Etmek İstiyorsun? Ürüne Göre Takas İlanları",
  description:
    "Telefon, iPhone, PS5, laptop, drone, bisiklet ve daha fazlası: ürüne göre takas ilanları ve takas rehberleri. Kullanmadığın eşyayı para ödemeden takas et.",
  alternates: { canonical: "/takas" },
};

export default async function TakasHubPage() {
  const counts = await getTopicCounts();
  const groups = CATEGORY_LIST.map((c) => ({
    ...c,
    topics: TAKAS_TOPICS.filter((t) => t.category === c.name),
  })).filter((g) => g.topics.length > 0);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CategoryBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Breadcrumbs items={[{ name: "Takas", href: "/takas" }]} />
        <div className="mb-6 mt-3">
          <h1 className="text-xl font-semibold sm:text-2xl">Ne takas etmek istiyorsun?</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Ürüne göre takas ilanları. Her sayfada o ürünün yayındaki ilanlarını, karşılığında o ürünü isteyen kişileri
            ve takas öncesi kontrol listesini bulursun.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {groups.map((g) => (
            <section key={g.slug}>
              <h2 className="mb-3 font-semibold">
                <Link href={`/kategori/${g.slug}`} className="hover:underline">
                  {g.name}
                </Link>
              </h2>
              <ul className="grid grid-cols-2 gap-2 text-sm">
                {g.topics.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/takas/${t.slug}`}
                      className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5 hover:border-ink"
                    >
                      <span className="font-medium">{t.name} takas</span>
                      <span className="text-xs text-muted">{counts.get(t.slug) ?? 0} ilan</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
