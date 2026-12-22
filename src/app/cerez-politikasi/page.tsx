import type { Metadata } from "next";
import InfoLayout, { type TocItem } from "@/components/info/InfoLayout";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description: "Takasla internet sitesi ve mobil platformunda kullanılan çerezler, takip teknolojileri ve çerez yönetimi politikası.",
  alternates: {
    canonical: "/cerez-politikasi",
  },
  // Yasal metin: sitede erişilebilir kalır, ancak arama sonuçlarında listelenmez (ince içerik oranını düşürür)
  robots: { index: false, follow: true },
  keywords: ["takasla çerez politikası", "cookie policy", "çerez yönetimi"],
};

const TOC: TocItem[] = [
  { id: "cerez-cookie-nedir", label: "1. Çerez (Cookie) Nedir?" },
  { id: "kullanilan-cerez-turleri", label: "2. Kullanılan Çerez Türleri" },
  { id: "cerezlerin-kullanim-amaclari", label: "3. Çerezlerin Kullanım Amaçları" },
  { id: "cerez-tercihlerinin-yonetimi", label: "4. Çerez Tercihlerinin Yönetimi" },
  { id: "iletisim", label: "5. İletişim" },
];

export default function CerezPolitikasiPage() {
  return (
    <InfoLayout path="/cerez-politikasi" title="Çerez Politikası" updated="22 Aralık 2026" toc={TOC}>
      <div className="doc">
        <section>
        <h2 id="cerez-cookie-nedir">1. Çerez (Cookie) Nedir?</h2>
        <p>
          Çerezler, internet sitemizi ziyaret ettiğinizde tarayıcınızda saklanan küçük
          metin dosyalarıdır. Tarayıcının yerel depolama alanı da benzer amaçla
          kullanılabilir. Mobil uygulamada işlenen veriler Gizlilik
          Politikası’nda açıklanır.
        </p>
      </section>

      <section>
        <h2 id="kullanilan-cerez-turleri">2. Kullanılan Çerez Türleri</h2>
        <ul>
          <li>
            <strong>Gerekli kayıtlar:</strong> Çerez tercihiniz, seçtiğiniz konum ve favoriye
            eklediğiniz ilanların numaraları tarayıcınızda saklanır. Site Cloudflare altyapısı üzerinden sunulur;
            Cloudflare güvenlik için zorunlu çerez kullanabilir.
          </li>
          <li>
            <strong>Analiz çerezleri:</strong> Google Analytics yalnızca “Kabul et”
            seçeneğine dokunursanız çalışır. “Yalnızca gerekli” seçerseniz yüklenmez.
          </li>
          <li>
            <strong>Çerezsiz ölçüm:</strong> Site trafiğini ve sayfa hızını ölçmek için
            çerez kullanmayan Cloudflare Web Analytics hizmetinden yararlanılır.
          </li>
        </ul>
      </section>

      <section>
        <h2 id="cerezlerin-kullanim-amaclari">3. Çerezlerin Kullanım Amaçları</h2>
        <p>
          Çerezler ve benzer kayıtlar; tercihlerinizi hatırlamak, siteyi güvenli
          şekilde sunmak ve izin vermeniz halinde sitenin nasıl kullanıldığını
          anlamak için kullanılır. Reklam çerezi kullanılmaz.
        </p>
      </section>

      <section>
        <h2 id="cerez-tercihlerinin-yonetimi">4. Çerez Tercihlerinin Yönetimi</h2>
        <p>
          Tarayıcı ayarlarınızdan çerezleri ve site verilerini dilediğiniz zaman
          silebilirsiniz. Sildiğinizde favori ilanlarınız da silinir, tercih penceresi yeniden gösterilir ve
          kararınızı değiştirebilirsiniz.
        </p>
      </section>

      <section>
        <h2 id="iletisim">5. İletişim</h2>
        <p>
          Çerez Politikamıza ilişkin her türlü soru ve talepleriniz için bizimle{" "}
          <a
            href="mailto:destek@takaslapp.com"
          >
            destek@takaslapp.com
          </a>{" "}
          adresi üzerinden iletişime geçebilirsiniz.
        </p>
      </section>
      </div>
    </InfoLayout>
  );
}
