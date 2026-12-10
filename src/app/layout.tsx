import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import CookieBanner from "@/components/CookieBanner";
import AppBanner from "@/components/AppBanner";
import { APP_STORE_URL, CRUNCHBASE_URL, LINKEDIN_URL, PLAY_STORE_URL } from "@/lib/site";
import "./globals.css";

// latin-ext: Türkçe karakterler (ğ, ş, ı, İ) aynı fontla çizilsin
const rubik = Rubik({
  subsets: ["latin", "latin-ext"],
  variable: "--font-rubik",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: "#151716",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://takaslapp.com"),
  title: {
    default: "Eşya Takası Sitesi ve Takas Uygulaması | Takasla",
    template: "%s - Takasla",
  },
  description:
    "Kullanmadığın eşyayı ücretsiz ilan ver, ihtiyacın olan ürünle para ödemeden takas et. Türkiye genelinde eşya takası ilanları Takasla'da.",
  authors: [{ name: "Takasla", url: "https://takaslapp.com" }],
  creator: "Takasla",
  publisher: "Takasla",
  category: "Shopping & Lifestyle",
  applicationName: "Takasla",
  icons: {
    icon: "/images/takasla-icon.jpg",
    apple: "/images/takasla-icon.jpg",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://takaslapp.com",
    siteName: "Takasla",
    title: "Eşya Takası Sitesi ve Takas Uygulaması | Takasla",
    description:
      "Kullanmadığın eşyaları ilana koy, aradığın ürünleri keşfet ve yeni bir şey satın almadan güvenle takas yap.",
    images: [
      {
        url: "/images/takasla-icon.jpg",
        width: 1024,
        height: 1024,
        alt: "Takasla",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Eşya Takası Sitesi ve Takas Uygulaması | Takasla",
    description:
      "Kullanmadığın eşyaları ilana koy, aradığın ürünleri keşfet ve yeni bir şey satın almadan güvenle takas yap.",
    site: "@takaslapp",
    creator: "@takaslapp",
    images: ["/images/takasla-icon.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  itunes: {
    appId: "6812309534",
  },
  // Yandex Webmaster ve Bing Webmaster Tools site sahipliği doğrulaması
  verification: {
    yandex: "214a7e2c4939eb68",
    other: {
      "msvalidate.01": "F49017C4A9C7A70A345B426B5A071AF2",
    },
  },
};

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "G-WGPBVYF545";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Schema.org Structured Data for Google Rich Results
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://takaslapp.com/#organization",
        name: "Takasla",
        url: "https://takaslapp.com",
        logo: "https://takaslapp.com/images/takasla-icon.jpg",
        email: "destek@takaslapp.com",
        sameAs: [
          "https://instagram.com/takaslapp",
          "https://x.com/takaslapp",
          LINKEDIN_URL,
          CRUNCHBASE_URL,
          APP_STORE_URL,
          PLAY_STORE_URL,
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Esenler Mh. Horasan Sk. Görgülü Center No:4/4",
          addressLocality: "Selçuklu",
          addressRegion: "Konya",
          addressCountry: "TR",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://takaslapp.com/#website",
        url: "https://takaslapp.com",
        name: "Takasla",
        description: "Eşya takası ilanları. Parayla değil, Takasla.",
        publisher: {
          "@id": "https://takaslapp.com/#organization",
        },
        inLanguage: "tr-TR",
      },
      {
        "@type": "SoftwareApplication",
        name: "Takasla - Yeni Nesil Takas",
        operatingSystem: "iOS, Android",
        applicationCategory: "ShoppingApplication",
        installUrl: [
          "https://apps.apple.com/tr/app/takasla-yeni-nesil-takas/id6812309534?l=tr",
          "https://play.google.com/store/apps/details?id=com.takaslapp.app",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "TRY",
        },
      },
    ],
  };

  return (
    <html lang="tr" className={rubik.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-white text-ink antialiased overflow-x-clip font-sans">
        {children}
        <CookieBanner gaId={GA_MEASUREMENT_ID} />
        <AppBanner />
      </body>
    </html>
  );
}
