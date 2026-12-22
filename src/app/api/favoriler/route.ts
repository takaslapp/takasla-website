import { NextResponse, type NextRequest } from "next/server";
import { getAllListings, toSummary } from "@/lib/listings";

/** Favori ilan numaralarının güncel özetleri: GET /api/favoriler?no=12345678,87654321 */
export async function GET(req: NextRequest) {
  const nos = new Set(
    (req.nextUrl.searchParams.get("no") ?? "")
      .split(",")
      .filter((n) => /^\d{8}$/.test(n))
      .slice(0, 100)
      .map(Number),
  );
  if (nos.size === 0) return NextResponse.json({ items: [] });
  const all = await getAllListings();
  // Veri alınamadıysa ilanlar "yayından kalkmış" sanılmasın.
  if (all.length === 0) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  return NextResponse.json(
    { items: all.filter((l) => nos.has(l.listingNo)).map(toSummary) },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
