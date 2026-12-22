import type { Metadata } from "next";
import SiteHeader from "@/components/market/SiteHeader";
import CategoryBar from "@/components/market/CategoryBar";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import FavoritesList from "@/components/market/FavoritesList";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Favorilerim",
  description: "Beğendiğin takas ilanları.",
  alternates: { canonical: "/favoriler" },
  // Kişiye özel liste: arama sonuçlarında yeri yok
  robots: { index: false, follow: true },
};

export default function FavorilerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CategoryBar active="favoriler" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Breadcrumbs items={[{ name: "Favorilerim", href: "/favoriler" }]} />
        <div className="mb-5 mt-3">
          <h1 className="text-xl font-semibold sm:text-2xl">Favorilerim</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Favorilerin yalnızca bu tarayıcıda saklanır; başka cihazda ya da uygulamada görünmez.
          </p>
        </div>
        <FavoritesList />
      </main>
      <Footer />
    </div>
  );
}
