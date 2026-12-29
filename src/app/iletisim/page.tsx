import type { Metadata } from "next";
import Link from "next/link";
import InfoLayout from "@/components/info/InfoLayout";
import { InstagramIcon, LinkedInIcon, XIcon } from "@/components/market/StoreBadges";
import { absoluteUrl, CONTACT_EMAIL, CRUNCHBASE_URL, LINKEDIN_URL, SHARE_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Takasla destek, hesap, KVKK başvurusu, ilan şikâyeti ve iş birliği talepleri için iletişim kanalları. Sorunu doğru kanala ileterek daha hızlı yanıt al.",
  alternates: { canonical: "/iletisim" },
  openGraph: {
    images: [SHARE_IMAGE],
    title: "Takasla iletişim",
    description: "Destek, KVKK başvuruları ve iş birliği için Takasla iletişim kanalları.",
    url: absoluteUrl("/iletisim"),
    type: "website",
    locale: "tr_TR",
    siteName: "Takasla",
  },
};

function mail(subject: string) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

/** En sık ihtiyaç duyulan üç yol: sayfanın en üstünde, doğrudan destek e-postasına gider. */
const PRIMARY = [
  {
    title: "Hesabımda sorun var",
    text: "Giriş yapamıyorum, profilim, ilanım ya da tekliflerimle ilgili bir sorun var.",
    hint: "Kullanıcı adını ve ekran görüntüsünü eklersen daha hızlı inceleriz.",
    action: { label: "Destek e-postası gönder", href: mail("Hesap / uygulama desteği") },
  },
  {
    title: "Bir ilanı bildirmek istiyorum",
    text: "Kurallara aykırı bir ilan ya da şüpheli bir kullanıcı gördüm.",
    hint: "En hızlısı uygulamadaki şikâyet ve bildirim araçları. E-postada ilan numarasını yaz.",
    action: { label: "İlanı bildir", href: mail("İlan / kullanıcı şikâyeti") },
  },
  {
    title: "Ödemem bakiyeme yansımadı",
    text: "TakasPara satın aldım, ödeme tamamlandı ama bakiyemde görünmüyor.",
    hint: "Ödeme tarihini ve kullanıcı adını yaz; dekont varsa ekle.",
    action: { label: "Destek e-postası gönder", href: mail("TakasPara ödemem bakiyeme yansımadı") },
    secondary: { label: "İptal ve iade koşulları", href: "/iptal-ve-iade-kosullari" },
  },
];

/** Daha seyrek gereken yollar: erişilebilir ama ilk üç eylemle aynı ağırlıkta değil. */
const OTHER = [
  {
    title: "Kişisel veriler (KVKK)",
    text: "Verilerine erişim, düzeltme veya silme talepleri. Başvurunun nasıl değerlendirildiği KVKK Aydınlatma Metni'nde açıklanır.",
    action: { label: "KVKK başvurusu", href: mail("KVKK başvurusu") },
  },
  {
    title: "Hesap silme",
    text: "Hesabını uygulamadaki Ayarlar bölümünden silebilirsin. Uygulamaya erişemiyorsan silme talebini e-postayla da iletebilirsin.",
    action: { label: "Hesap ve veri silme", href: "/hesap-ve-veri-silme" },
  },
  {
    title: "Basın ve iş birliği",
    text: "Röportaj, içerik ortaklığı, kurumsal iş birliği ve etkinlik teklifleri için konu satırında kurumunun adını belirt.",
    action: { label: "Teklif gönder", href: mail("İş birliği") },
  },
];

export default function IletisimPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Takasla iletişim",
    url: absoluteUrl("/iletisim"),
    mainEntity: {
      "@type": "Organization",
      name: "Takasla",
      url: absoluteUrl("/"),
      contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, availableLanguage: "Turkish" }],
      sameAs: ["https://instagram.com/takaslapp", "https://x.com/takaslapp", LINKEDIN_URL, CRUNCHBASE_URL],
    },
  };

  return (
    <InfoLayout
      path="/iletisim"
      title="İletişim"
      lead="Sorununa en uygun yolu seç; e-posta konu satırı hazır gelir ve talebin doğru kişiye daha hızlı ulaşır."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section aria-labelledby="hizli-yardim" className="max-w-4xl">
        <h2 id="hizli-yardim" className="text-lg font-semibold">
          Ne konuda yardım istiyorsun?
        </h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {PRIMARY.map((t) => (
            <li key={t.title} className="flex flex-col rounded-xl border border-line bg-white p-5">
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">{t.text}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.hint}</p>
              <div className="mt-auto pt-4">
                <a
                  href={t.action.href}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black"
                >
                  {t.action.label}
                </a>
                {t.secondary && (
                  <Link href={t.secondary.href} className="mt-2.5 block text-center text-sm text-muted underline underline-offset-2 hover:text-ink">
                    {t.secondary.label}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Tüm talepler için tek adres:{" "}
          <a href={mail("Takasla")} className="font-medium text-ink underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>
          . İş günlerinde yanıtlıyoruz.
        </p>
      </section>

      <section className="mt-12 max-w-4xl" aria-labelledby="diger">
        <h2 id="diger" className="text-base font-semibold">
          Diğer konular
        </h2>
        <ul className="mt-3 border-t border-line">
          {OTHER.map((t) => (
            <li key={t.title} className="grid gap-1.5 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-8">
              <div>
                <h3 className="text-[15px] font-medium">{t.title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{t.text}</p>
              </div>
              {t.action.href.startsWith("/") ? (
                <Link href={t.action.href} className="text-sm text-link underline underline-offset-2 sm:pt-0.5">
                  {t.action.label}
                </Link>
              ) : (
                <a href={t.action.href} className="text-sm text-link underline underline-offset-2 sm:pt-0.5">
                  {t.action.label}
                </a>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          <span>Sosyal medya:</span>
          <a href="https://instagram.com/takaslapp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink hover:underline">
            <InstagramIcon /> @takaslapp
          </a>
          <a href="https://x.com/takaslapp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink hover:underline">
            <XIcon /> @takaslapp
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink hover:underline">
            <LinkedInIcon /> Takasla
          </a>
        </div>
      </section>

      <section className="doc mt-12">
        <h2 id="once-bak">Yazmadan önce</h2>
        <p>
          Teklifler, TakasPara ve takas süreciyle ilgili soruların çoğunun cevabı{" "}
          <Link href="/sss">Sıkça Sorulan Sorular</Link> sayfasında. Takasla&apos;nın hizmet sağlayıcı ve adres
          bilgileri <Link href="/iletisim-ve-ticari-bilgiler">İletişim ve Ticari Bilgiler</Link> sayfasında yer alır.
        </p>
        <p>
          Takasla hiçbir zaman e-posta, SMS veya mesajla şifreni, doğrulama kodunu ya da ödeme bilgini istemez. Böyle
          bir talep alırsan yanıt verme ve bize bildir.
        </p>
      </section>
    </InfoLayout>
  );
}
