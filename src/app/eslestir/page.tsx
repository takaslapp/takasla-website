import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/market/SiteHeader";
import CategoryBar from "@/components/market/CategoryBar";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import ListingGrid from "@/components/market/ListingGrid";
import SwapForm from "@/components/market/SwapForm";
import Footer from "@/components/Footer";
import { getAllListings, type Listing } from "@/lib/listings";
import { matchSwaps } from "@/lib/swap-match";

export const revalidate = 60;

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 80) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Takas Eşleştirici: Elindekini Yaz, Uyan İlanları Gör",
    description:
      "Elindeki eşyayı ve karşılığında istediğini yaz; Takasla iki tarafın da isteğine uyan takas ilanlarını bulsun. Üye olmadan, ücretsiz.",
    alternates: { canonical: "/eslestir" },
    robots: first(sp.var) || first(sp.istiyorum) ? { index: false, follow: true } : undefined,
  };
}

const EXAMPLES: [string, string][] = [
  ["Laptop", "PS4"],
  ["Telefon", "Drone"],
  ["Drone", "Laptop"],
  ["Tablet", "3D Yazıcı"],
];

function Results({ title, text, listings, max = 24 }: { title: string; text: string; listings: Listing[]; max?: number }) {
  if (listings.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">
        {title} <span className="font-normal text-muted">({listings.length})</span>
      </h2>
      <p className="mb-4 mt-1 max-w-3xl text-sm text-muted">{text}</p>
      <ListingGrid listings={listings.slice(0, max)} />
    </section>
  );
}

export default async function EslestirPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const have = first(sp.var);
  const want = first(sp.istiyorum);
  const asked = Boolean(have || want);
  const m = asked ? matchSwaps(await getAllListings(), have, want) : null;
  const total = m ? m.mutual.length + m.open.length + m.other.length + m.wanting.length : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CategoryBar active="eslestir" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Breadcrumbs items={[{ name: "Takas eşleştirici", href: "/eslestir" }]} />
        <div className="mb-5 mt-3">
          <h1 className="text-xl font-semibold sm:text-2xl">Takas eşleştirici</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Elindekini ve karşılığında istediğini yaz. Önce iki tarafın da isteğine uyan ilanları gösterelim.
          </p>
        </div>

        <div className="rounded-xl bg-surface p-4 sm:p-5">
          <SwapForm key={`${have}|${want}`} have={have} want={want} />
        </div>

        {!asked && (
          <>
            <div className="mt-5">
              <p className="mb-2 text-sm text-muted">Örnekler</p>
              <ul className="flex flex-wrap gap-2 text-sm">
                {EXAMPLES.map(([a, b]) => (
                  <li key={a + b}>
                    <Link
                      href={`/eslestir?${new URLSearchParams({ var: a, istiyorum: b })}`}
                      rel="nofollow"
                      prefetch={false}
                      className="inline-flex h-9 items-center rounded-full border border-line px-3.5 hover:border-ink"
                    >
                      {a} var, {b} istiyorum
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <section className="mt-12 grid gap-8 border-t border-line pt-8 text-[14px] leading-relaxed text-muted md:grid-cols-3">
              <div>
                <h2 className="font-semibold text-ink">Nasıl eşleştiriyor?</h2>
                <p className="mt-2">
                  Her ilanda sahibinin verdiği ürün ve &quot;karşılığında&quot; istediği yazar. Eşleştirici bu iki bilgiyi senin
                  yazdıklarınla karşılaştırır.
                </p>
              </div>
              <div>
                <h2 className="font-semibold text-ink">Tam uyan ilan yoksa?</h2>
                <p className="mt-2">
                  İstediğin ürünü verip her teklife açık olanları, ardından elindekini isteyen diğer ilanları görürsün.
                </p>
              </div>
              <div>
                <h2 className="font-semibold text-ink">Sonra ne yapacağım?</h2>
                <p className="mt-2">
                  Beğendiğin ilanı aç ve uygulamadan teklif gönder. Adımların tamamı{" "}
                  <Link href="/nasil-calisir" className="text-link underline">
                    Nasıl çalışır
                  </Link>{" "}
                  sayfasında.
                </p>
              </div>
            </section>
          </>
        )}

        {m && have && want && m.mutual.length === 0 && total > 0 && (
          <p className="mt-6 rounded-lg border border-line p-4 text-sm">
            Şu an &quot;{want}&quot; verip karşılığında açıkça &quot;{have}&quot; isteyen ilan yok. En yakın seçenekler aşağıda.
          </p>
        )}

        {m && (
          <>
            <Results
              title="Karşılıklı uyanlar"
              text="İstediğin ürünü veriyor, karşılığında da elindekini istiyor. Teklifinin kabul edilme ihtimali en yüksek ilanlar."
              listings={m.mutual}
            />
            <Results
              title={`${want} veriyor, her teklife açık`}
              text="Sahibi belirli bir ürün istemiyor; elindekiyle teklif verebilirsin."
              listings={m.open}
            />
            <Results
              title={have ? `Elindekini isteyen diğer ilanlar` : ""}
              text={`Karşılığında "${have}" isteyenler. Verdikleri ürün işine yarayabilir.`}
              listings={m.wanting}
            />
            <Results
              title={have ? `${want} veriyor, başka bir şey istiyor` : `${want} veren diğer ilanlar`}
              text="Karşılığında istenen ürünü ilanda görebilirsin; yine de teklif verebilirsin."
              listings={m.other}
              max={12}
            />
          </>
        )}

        {m && total === 0 && (
          <div className="mt-8 rounded-lg border border-dashed border-line px-6 py-12 text-center">
            <p className="font-medium">Bu eşleşmeye uyan ilan şu an yok.</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Daha genel bir ad dene (ör. &quot;Samsung S21&quot; yerine &quot;telefon&quot;) ya da ilanını ver, teklifler sana gelsin.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <a href="/indir" className="inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black">
                İlanını ver
              </a>
              <Link href="/ilanlar" className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-medium hover:border-ink">
                Tüm ilanlar
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
