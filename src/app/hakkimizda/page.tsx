import type { Metadata } from "next";
import Link from "next/link";
import InfoLayout from "@/components/info/InfoLayout";
import { StoreBadges } from "@/components/market/StoreBadges";
import { absoluteUrl, CONTACT_EMAIL, SHARE_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Takasla, kullanmadığın eşyayı para ödemeden başka bir eşyayla takas etmeni sağlayan ilan platformudur. Nasıl çalıştığımızı, ilkelerimizi ve ekibimizi tanı.",
  alternates: { canonical: "/hakkimizda" },
  openGraph: {
    images: [SHARE_IMAGE],
    title: "Takasla hakkında",
    description: "Para yerine eşya: Takasla'nın neden kurulduğu ve nasıl çalıştığı.",
    url: absoluteUrl("/hakkimizda"),
    type: "website",
    locale: "tr_TR",
    siteName: "Takasla",
  },
};

/** Neden Takasla: güven veren üç somut bilgi. */
const FACTS: { title: string; text: string; link?: { href: string; label: string } }[] = [
  {
    title: "İlanlar inceleniyor",
    text: "Her ilan yayına girmeden önce Topluluk Kuralları'na göre kontrol edilir. Yasaklı ürünler, yanıltıcı ilanlar ve sahte hesaplar yayından kaldırılır.",
    link: { href: "/topluluk-kurallari", label: "Topluluk kuralları" },
  },
  {
    title: "İlk takasın ücretsiz",
    text: "İlan vermek her zaman ücretsiz, ilk takasın da. Sonraki takaslarda gönderenden, teklif kabul edilirse kabul edenden de 10 TakasPara işlem bedeli alınır; kabul edilmeyen teklifte gönderenin bedeli iade edilir.",
    link: { href: "/nasil-calisir#takaspara", label: "Ücret tablosu" },
  },
  {
    title: "Teslimi taraflar belirler",
    text: "Teklif kabul edilince uygulamada yazışırsın; buluşma yerini ve saatini karşı tarafla birlikte seçersin. Takasla ürün bedeli, kapora veya kargo ücreti toplamaz.",
  },
];

const PRINCIPLES = [
  {
    title: "Sade kurallar",
    text: "Teklif ve iade koşullarını tek cümleyle anlatabileceğimiz kadar basit tutuyoruz. Kuralların tamamı Kullanım Koşulları'nda ve Sıkça Sorulan Sorular'da açıkça yazılı.",
  },
  {
    title: "Karşılıklı güven",
    text: "Tamamlanan her takastan sonra taraflar birbirini değerlendirir. Profilde görünen takas sayısı ve puan, bir sonraki kullanıcının karar vermesine yardımcı olur.",
  },
  {
    title: "Gerekli kadar veri",
    text: "Hizmeti sunmak için gereken bilgiyi işler, kişisel verileri KVKK kapsamında korur ve hesabını sildiğinde verilerini mevzuatın izin verdiği ölçüde sileriz.",
  },
];

export default function HakkimizdaPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Takasla hakkında",
    url: absoluteUrl("/hakkimizda"),
    about: { "@type": "Organization", name: "Takasla", url: absoluteUrl("/"), email: CONTACT_EMAIL },
  };

  return (
    <InfoLayout
      path="/hakkimizda"
      title="Hakkımızda"
      lead="Takasla'yı Konya'da geliştirdik. Amacımız basit: Kullanmadığın eşyayı satmakla uğraşmadan, ihtiyacın olan bir şeyle değiştirmeni kolaylaştırmak."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_220px] md:gap-12" aria-labelledby="neden-takasla">
        <div>
          <h2 id="neden-takasla" className="text-lg font-semibold">
            Neden Takasla?
          </h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">
            Bağımsız ve küçük bir ekibiz; uygulamamız App Store ve Google Play&apos;de yayında. Bu sitede ilanları
            herkes görebilir, teklif göndermek ve mesajlaşmak için uygulamayı kullanırsın.
          </p>
          <ul className="mt-5 border-t border-line">
            {FACTS.map((f) => (
              <li key={f.title} className="border-b border-line py-4">
                <h3 className="font-medium">{f.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{f.text}</p>
                {f.link && (
                  <Link href={f.link.href} className="mt-1.5 inline-block text-sm text-link underline underline-offset-2">
                    {f.link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
        <img
          src="/images/app/takasla-app-kesfet.webp"
          alt="Takasla uygulamasında ilanları keşfet ekranı"
          width={220}
          height={476}
          loading="lazy"
          className="mx-auto hidden w-[200px] rounded-2xl border border-line md:block"
        />
      </section>

      <section className="doc mt-12">
        <h2 id="neden">Neden takas?</h2>
        <p>
          Hemen her evde bir “bir gün lazım olur” dolabı var: bir kez giyilip kaldırılan mont, çocuk büyüdüğü için
          kullanılmayan bebek arabası, yenisi alınınca çekmeceye giren telefon. Satmak uğraştırıyor, atmak israf.
          Senin işine yaramayan eşya başkasının ihtiyacı olabilir, onun elindeki de senin. Pazarlık ve fiyat
          etiketi yok: ilanında karşılığında ne aradığını yazarsın, teklifler buna göre gelir.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="ilkeler">
        <h2 id="ilkeler" className="text-lg font-semibold">
          Nasıl çalışıyoruz
        </h2>
        <ol className="mt-4 space-y-6">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 sm:max-w-3xl">
              <span className="pt-0.5 text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-medium">{p.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10 flex max-w-3xl flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          <p className="font-medium">Takasla&apos;yı uygulamada dene</p>
          <p className="mt-0.5 text-muted">
            Öneri, şikâyet veya iş birliği için <Link href="/iletisim" className="underline">iletişim sayfası</Link>.
          </p>
          <p className="mt-0.5 text-muted">
            <Link href="/nasil-calisir" className="underline">
              Nasıl çalışır
            </Link>{" "}
            ·{" "}
            <Link href="/sss" className="underline">
              Sıkça sorulan sorular
            </Link>{" "}
            ·{" "}
            <Link href="/kariyer" className="underline">
              Kariyer
            </Link>
          </p>
        </div>
        <StoreBadges height={42} />
      </div>
    </InfoLayout>
  );
}
