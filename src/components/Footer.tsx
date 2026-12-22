import Link from "next/link";
import Image from "next/image";
import { CONTACT_EMAIL, LINKEDIN_URL } from "@/lib/site";
import { CATEGORY_LIST } from "@/lib/taxonomy";
import { AppStoreBadge, GooglePlayBadge, InstagramIcon, LinkedInIcon, XIcon } from "@/components/market/StoreBadges";

interface FooterProps {
  className?: string;
  /** Eski sayfalarla uyumluluk için tutuluyor; artık kullanılmıyor. */
  outerBg?: string;
  showAboutTeaser?: boolean;
}

type Column = { title: string; links: { href: string; label: string }[] };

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

function LinkList({ title, links }: Column) {
  return (
    <div>
      <p className="mb-4 font-semibold">{title}</p>
      <ul className="space-y-2.5 text-muted">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-ink hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer({ className = "" }: FooterProps = {}) {
  return (
    <footer className={`border-t border-line bg-white text-sm ${className}`}>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Image src="/images/takasla-koyu-logo.webp" alt="Takasla" width={146} height={42} className="h-[42px] w-auto" />
          <p className="mt-3 max-w-xs text-muted">
            Eşya takası ilan platformu. Kullanmadığını ver, ihtiyacın olanı al.
          </p>
          <div className="mt-5 flex flex-col items-start gap-2.5">
            <AppStoreBadge height={36} />
            <GooglePlayBadge height={36} />
          </div>
          <div className="mt-5 flex items-center gap-4 text-muted">
            <a href="https://instagram.com/takaslapp" target="_blank" rel="noopener noreferrer" aria-label="Takasla Instagram" className="hover:text-ink">
              <InstagramIcon />
            </a>
            <a href="https://x.com/takaslapp" target="_blank" rel="noopener noreferrer" aria-label="Takasla X" className="hover:text-ink">
              <XIcon />
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Takasla LinkedIn" className="hover:text-ink">
              <LinkedInIcon />
            </a>
          </div>
        </div>

        <LinkList title="Kategoriler" links={CATEGORY_LIST.map((c) => ({ href: `/kategori/${c.slug}`, label: c.name }))} />

        {COLUMNS.map((col) => (
          <LinkList key={col.title} {...col} />
        ))}
        <div className="space-y-8">
          {COMPANY.map((col) => (
            <LinkList key={col.title} {...col} />
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-xs text-muted lg:flex-row lg:justify-between">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} Takasla. Parayla Değil, Takasla.</p>
            <p>Takas teklifleri, mesajlaşma ve takas işlemleri resmi Takasla uygulaması üzerinden yapılır.</p>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-0 lg:max-w-xl lg:justify-end">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 hover:text-ink hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
