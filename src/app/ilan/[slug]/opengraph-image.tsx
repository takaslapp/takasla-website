import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import sharp from "sharp";
import { getListingByNo } from "@/lib/listings";
import { listingNoFromSlug, parseLocation } from "@/lib/taxonomy";

/** Paylaşım görseli: ilanın fotoğrafı + "Bunu veriyor → karşılığında şunu istiyor". */
export const alt = "Takasla takas ilanı";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const PHOTO = 630;

/** Görsel üretici WebP okuyamaz; ilan fotoğrafı kare JPEG'e çevrilir. Yalnızca kendi CDN'imizden okunur. */
async function photoData(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.hostname !== "cdn.takaslapp.com") return null;
    const res = await fetch(u, { signal: AbortSignal.timeout(6000), cache: "no-store" });
    if (!res.ok) return null;
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .rotate()
      .resize(PHOTO, PHOTO, { fit: "cover" })
      .flatten({ background: "#f6f7f5" })
      .jpeg({ quality: 85 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch (e) {
    console.error("[og] fotoğraf işlenemedi", e);
    return null;
  }
}

const logo = readFile(join(process.cwd(), "public/images/takasla-koyu-logo.webp"))
  .then((b) => sharp(b).resize({ width: 400 }).png().toBuffer())
  .then((b) => `data:image/png;base64,${b.toString("base64")}`)
  .catch(() => null);

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const no = listingNoFromSlug((await params).slug);
  const l = no ? await getListingByNo(no) : null;
  if (!l) notFound();

  const [photo, logoSrc] = await Promise.all([photoData(l.imageUrl), logo]);
  const { city } = parseLocation(l.location);

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", color: "#141614" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        {photo && <img src={photo} width={PHOTO} height={PHOTO} />}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 44px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, color: "#5f6661" }}>Bunu veriyor</div>
            <div style={{ marginTop: 8, fontSize: l.title.length > 36 ? 40 : 50, lineHeight: 1.15 }}>{cut(l.title, 62)}</div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 28 }}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#2f6b12" strokeWidth="2.2">
                <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
              </svg>
            </div>
            <div style={{ marginTop: 24, fontSize: 26, color: "#5f6661" }}>Karşılığında</div>
            <div style={{ marginTop: 8, fontSize: 38, lineHeight: 1.2, color: "#2f6b12" }}>
              {cut(l.wantedItem || "Tekliflere açık", 56)}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            {logoSrc ? <img src={logoSrc} height={46} /> : <div style={{ fontSize: 34 }}>Takasla</div>}
            <div style={{ fontSize: 26, color: "#5f6661" }}>{city ?? ""}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );

  // PNG 1 MB'ı aşabiliyor; WhatsApp büyük görselleri göstermez. JPEG ~100 KB.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
