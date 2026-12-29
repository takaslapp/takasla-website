import type { NextConfig } from "next";
import { BLOG_REDIRECTS } from "./src/data/blog-redirects";

/**
 * Tüm sayfalara eklenen güvenlik başlıkları.
 * HSTS yalnızca bu alan adı içindir: includeSubDomains ve preload bilerek yok (admin, cdn ve supabase
 * alt alan adlarını etkilemesin).
 */
const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=2592000" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  compress: true,
  poweredByHeader: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  images: {
    // Tek biçim: Cloudflare aynı adresi herkese güvenle önbellekten verebilir. Ayrıca AVIF'e göre
    // sunucuyu yaklaşık üçte bir oranında yorar; dosya %40 kadar büyüktür (29 Aralık 2026 ölçümü).
    formats: ["image/webp"],
    // 65: ilan kartları, 80: bannerlar (düz renk ve kalın yazı düşük kalitede bulanıklaşıyor), 75: diğerleri
    qualities: [65, 75, 80],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.takaslapp.com",
      },
    ],
  },
  allowedDevOrigins: ["192.168.1.218", "localhost:3000", "0.0.0.0:3000"],
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      // Eski Sanity Studio adresi: blog artık admin panelden yönetiliyor
      {
        source: "/studio/:path*",
        destination: "https://admin.takaslapp.com/blog",
        permanent: false,
      },
      // WWW -> non-WWW permanent redirect (HTTP 308)
      // Excludes /.well-known to keep Apple Universal Links (apple-app-site-association) working without redirect
      {
        source: "/:path((?!\\.well-known).*)",
        has: [
          {
            type: "host",
            value: "www.takaslapp.com",
          },
        ],
        destination: "https://takaslapp.com/:path",
        permanent: true,
      },
      ...Object.entries(BLOG_REDIRECTS).map(([from, to]) => ({
        source: `/blog/${from}`,
        destination: `/blog/${to}`,
        permanent: true,
      })),
      { source: "/app", destination: "/indir", permanent: false },
      { source: "/ios", destination: "/indir", permanent: false },
      { source: "/download", destination: "/indir", permanent: false },
      { source: "/yukle", destination: "/indir", permanent: false },
      { source: "/kvkk", destination: "/kvkk-aydinlatma-metni", permanent: true },
      { source: "/terms", destination: "/kullanim-kosullari", permanent: true },
      { source: "/kullanim-sartlari", destination: "/kullanim-kosullari", permanent: true },
      { source: "/privacy", destination: "/gizlilik-politikasi", permanent: true },
      { source: "/topluluk", destination: "/topluluk-kurallari", permanent: true },
      { source: "/veri-silme", destination: "/hesap-ve-veri-silme", permanent: true },
      { source: "/hesap-silme", destination: "/hesap-ve-veri-silme", permanent: true },
    ];
  },
};

export default nextConfig;
