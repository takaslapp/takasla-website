import Image from "next/image";
import Link from "next/link";
import { CONTACT_EMAIL, LINKEDIN_URL } from "@/lib/site";
import { CATEGORY_LIST } from "@/lib/taxonomy";
import FooterColumn, { type FooterLink } from "@/components/footer/FooterColumn";
import NewsletterForm from "@/components/footer/NewsletterForm";
import { AppStoreBadge, GooglePlayBadge, InstagramIcon, LinkedInIcon, XIcon } from "@/components/market/StoreBadges";

interface FooterProps {
  className?: string;
  /** Eski sayfalarla uyumluluk için tutuluyor; artık kullanılmıyor. */
  outerBg?: string;
  showAboutTeaser?: boolean;
}

type Column = { title: string; links: FooterLink[] };

const COLUMNS: Column[] = [
  {
    title: "Popüler takaslar",
    links: [
      { href: "/takas/telefon", label: "Telefon takas" },
      { href: "/takas/iphone", label: "iPhone takas" },
      { href: "/takas/ps5", label: "PS5 takas" },
      { href: "/takas/laptop", label: "Laptop takas" },
      { href: "/takas/bilgisayar", label: "Bilgisayar takas" },
      { href: "/takas/drone", label: "Drone takas" },
      { href: "/takas/bisiklet", label: "Bisiklet takas" },
      { href: "/takas", label: "Tüm ürünler" },
    ],
  },
  {
    title: "Keşfet",
    links: [
      { href: "/ilanlar", label: "Tüm ilanlar" },
      { href: "/eslestir", label: "Takas eşleştirici" },
      { href: "/favoriler", label: "Favorilerim" },
      { href: "/sehir/istanbul", label: "İstanbul ilanları" },
      { href: "/sehir/ankara", label: "Ankara ilanları" },
      { href: "/sehir/izmir", label: "İzmir ilanları" },
      { href: "/sehir/konya", label: "Konya ilanları" },
      { href: "/blog", label: "Takas rehberleri" },
    ],
  },
];

/** Kısa listeler: tek sütunda alt alta */
const COMPANY: Column[] = [
  {
    title: "Takasla",
    links: [
      { href: "/hakkimizda", label: "Hakkımızda" },
      { href: "/nasil-calisir", label: "Nasıl çalışır?" },
      { href: "/kariyer", label: "Kariyer" },
      { href: "/iletisim", label: "İletişim" },
    ],
  },
  {
    title: "Yardım",
    links: [
      { href: "/sss", label: "Sıkça sorulan sorular" },
      { href: "/topluluk-kurallari", label: "Topluluk kuralları" },
      { href: "/hesap-ve-veri-silme", label: "Hesap ve veri silme" },
      { href: `mailto:${CONTACT_EMAIL}`, label: "Destek" },
    ],
  },
];

const LEGAL = [
  { href: "/kullanim-kosullari", label: "Kullanım Koşulları" },
  { href: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
  { href: "/kvkk-aydinlatma-metni", label: "KVKK Aydınlatma Metni" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
  { href: "/mesafeli-hizmet-sozlesmesi", label: "Mesafeli Hizmet Sözleşmesi" },
  { href: "/on-bilgilendirme-formu", label: "Ön Bilgilendirme Formu" },
  { href: "/iptal-ve-iade-kosullari", label: "İptal ve İade" },
  { href: "/iletisim-ve-ticari-bilgiler", label: "Ticari Bilgiler" },
];

/** Sitenin gerçekten uyguladığı güven kuralları (bkz. Topluluk Kuralları). */
const TRUST = [
  { title: "İlanlar inceleniyor", text: "Her ilan yayına girmeden önce kontrol edilir.", icon: "M12 3l7 3v5c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V6l7-3zM9 12l2.2 2.2L15.5 10" },
  { title: "Yüz yüze takas", text: "Ürünü görüp kontrol ederek değiştirirsin.", icon: "M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" },
  { title: "Kapora yok", text: "Takasla ürün bedeli, kapora veya kargo ücreti almaz.", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.8 5.8l12.4 12.4" },
];

const SOCIAL = [
  { href: "https://instagram.com/takaslapp", label: "Takasla Instagram", icon: <InstagramIcon /> },
  { href: "https://x.com/takaslapp", label: "Takasla X", icon: <XIcon /> },
  { href: LINKEDIN_URL, label: "Takasla LinkedIn", icon: <LinkedInIcon /> },
];

const NOTE_LINK = "text-white/85 underline underline-offset-2 hover:text-white";

export default function Footer({ className = "" }: FooterProps = {}) {
  return (
    <footer className={`mt-6 text-sm text-white sm:px-3 sm:pb-3 ${className}`}>
      <div className="rounded-t-[28px] bg-[#03291f] [&_:focus-visible]:outline-brand! sm:rounded-[36px]">
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8 sm:pb-8 lg:px-12 lg:pt-14">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 pb-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pb-12">
            <div>
              <h2 className="text-balance text-[22px] font-semibold leading-tight sm:text-[26px]">Yeni takaslardan ilk sen haberdar ol</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-white/75">
                Öne çıkan ilanlar ve yeni takas rehberleri <span className="whitespace-nowrap">e-postana</span> gelsin.
              </p>
              <NewsletterForm />
            </div>
            <div className="flex flex-col gap-5 lg:items-end">
              <Image src="/images/takasla-yesil-logo.webp" alt="Takasla" width={800} height={216} sizes="150px" className="h-10 w-auto self-start lg:self-end" />
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 self-start text-[15px] font-medium hover:underline lg:self-end">
                {CONTACT_EMAIL}
              </a>
              <ul className="flex gap-3">
                {SOCIAL.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#03291f] hover:bg-brand"
                    >
                      {s.icon}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2.5">
                <AppStoreBadge height={40} />
                <GooglePlayBadge height={40} />
              </div>
            </div>
          </div>

          <nav aria-label="Site haritası" className="border-t border-white/10 lg:grid lg:grid-cols-5 lg:gap-x-8 lg:border-white/15 lg:py-10">
            <FooterColumn title="Kategoriler" links={CATEGORY_LIST.map((c) => ({ href: `/kategori/${c.slug}`, label: c.name }))} />
            {COLUMNS.map((col) => (
              <FooterColumn key={col.title} {...col} />
            ))}
            <div className="lg:space-y-8">
              {COMPANY.map((col) => (
                <FooterColumn key={col.title} {...col} />
              ))}
            </div>
            <FooterColumn title="Yasal" links={LEGAL} />
          </nav>

          <ul className="grid gap-5 py-8 sm:grid-cols-3 sm:gap-6 lg:border-t lg:border-white/15">
            {TRUST.map((t) => (
              <li key={t.title} className="flex gap-3">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0 text-brand">
                  <path d={t.icon} />
                </svg>
                <div>
                  <p className="font-semibold">{t.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-white/70">{t.text}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* İfadeler Kullanım Koşulları ve Ticari Bilgiler sayfalarıyla aynı anlamdadır; oralar değişirse burası da güncellenmeli. */}
          <div className="space-y-2.5 border-t border-white/15 py-7 text-[12.5px] leading-relaxed text-white/65">
            <p>
              Takasla, kullanıcıların eşya takası için birbirini bulmasını sağlayan bir aracılık platformudur; ilanlardaki
              ürünlerin satıcısı, alıcısı veya sahibi değildir. Ürünün doğruluğu, durumu ve teslimi ilgili kullanıcıların
              sorumluluğundadır. Teklifler, mesajlaşma ve takas işlemleri resmi Takasla uygulaması üzerinden yapılır.
            </p>
            <p>
              Site, çalışması için gerekli kayıtları kullanır; analiz çerezleri yalnızca izin verirsen çalışır. Ayrıntılar{" "}
              <Link href="/cerez-politikasi" className={NOTE_LINK}>Çerez Politikası</Link> ve{" "}
              <Link href="/kvkk-aydinlatma-metni" className={NOTE_LINK}>KVKK Aydınlatma Metni</Link> sayfalarında. Uygulama
              bildirimlerini telefonunun ayarlarından kapatabilir, bültenden her e-postadaki bağlantıyla ayrılabilirsin. Kurallara aykırı bir ilan görürsen{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={NOTE_LINK}>{CONTACT_EMAIL}</a> adresine yaz.
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/15 pt-6 text-[13px] leading-relaxed text-white/70 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-white">© {new Date().getFullYear()} Takasla. Parayla Değil, Takasla.</p>
            </div>
            <a href="#" className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-white/25 px-4 font-medium text-white hover:border-white sm:self-auto">
              Yukarı çık
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
