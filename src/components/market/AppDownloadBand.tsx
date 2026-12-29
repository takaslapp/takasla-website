import Image from "next/image";
import { AppStoreBadge, GooglePlayBadge } from "./StoreBadges";

const CAMPAIGN = "anasayfa-bant";

/**
 * Ana sayfadaki uygulama indirme bölümü.
 * - Telefonda: üstte metin, altta telefon görseli ile mağaza düğmeleri. QR gösterilmez;
 *   ziyaretçi kendi ekranındaki kodu okutamaz.
 * - Geniş ekranda: telefon, metin ve QR yan yana; mağaza düğmeleri bilgisayarda gizli, tablette görünür. QR kod /indir adresine gider,
 *   o sayfa telefona göre App Store'u ya da Google Play'i açar.
 */
export default function AppDownloadBand() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 sm:pt-12" aria-labelledby="uygulamayi-indir">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#e6f8b8] via-[#f1fadb] to-[#d8f0e4] px-4 pt-7 [grid-template-areas:'metin_metin'_'telefon_dugme'] md:grid-cols-[auto_minmax(0,1fr)_auto] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-8 md:px-8 md:pt-8 md:[grid-template-areas:'telefon_._qr'_'telefon_metin_qr'_'telefon_dugme_qr'_'telefon_._qr'] lg:gap-x-14 lg:px-14 lg:pt-10">
        <div className="text-center [grid-area:metin] md:text-left">
          <h2
            id="uygulamayi-indir"
            className="text-balance text-[22px] font-semibold leading-tight tracking-[-0.01em] text-[#034332] md:text-[20px] lg:text-[24px] xl:text-[32px]"
          >
            <span className="block">Şimdi Takasla Mobil</span> <span className="block">Uygulamasını İndirin!</span>
          </h2>
          <p className="mx-auto mt-2 max-w-md text-balance text-[15px] leading-relaxed text-[#3d4a43] md:mx-0 lg:mt-3">
            <span className="hidden md:inline">QR kodu okutarak Takasla mobil uygulamasını indirin, </span>
            <span className="md:hidden">Takasla mobil uygulamasını indirin, </span>
            eşyalarınızı ücretsiz ilan verip kolayca takas edin.
          </p>
        </div>

        <Image
          src="/images/app/takasla-app-telefon-mockup.webp"
          alt="Takasla uygulamasının ana ekranı"
          width={1179}
          height={1334}
          sizes="(min-width: 1024px) 270px, (min-width: 768px) 200px, 50vw"
          className="mt-5 h-auto w-full max-w-[210px] self-end justify-self-center [grid-area:telefon] md:mt-0 md:w-[200px] md:max-w-none lg:w-[270px]"
        />

        <div className="flex flex-col items-start justify-center gap-2.5 self-center py-5 [grid-area:dugme] md:flex-row md:flex-wrap md:justify-start md:pb-0 md:pt-5 lg:hidden">
          <AppStoreBadge height={40} source={CAMPAIGN} />
          <GooglePlayBadge height={40} campaign={CAMPAIGN} />
        </div>

        <div className="mb-8 hidden w-[176px] self-center rounded-2xl bg-white p-4 text-center [grid-area:qr] md:block lg:mb-10 lg:w-[216px] lg:p-5">
          <p className="text-balance text-[13px] leading-snug text-ink lg:text-sm">Uygulamayı aşağıdaki QR kodu okutarak indirebilirsiniz.</p>
          <Image
            src="/images/app/takasla-uygulama-qr-kod.webp"
            alt="Takasla uygulamasını indirme sayfasına giden QR kod"
            width={660}
            height={660}
            unoptimized
            className="mt-3 h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
