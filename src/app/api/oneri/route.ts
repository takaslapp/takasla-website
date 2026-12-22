import { NextResponse, type NextRequest } from "next/server";
import { getAllListings } from "@/lib/listings";
import { searchListings, suggestPages, type Suggestion } from "@/lib/search";
import { listingPath, parseLocation } from "@/lib/taxonomy";

/** Arama kutusu önerileri: GET /api/oneri?q=dro */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return NextResponse.json({ items: [] });
  const listings: Suggestion[] = searchListings(await getAllListings(), q)
    .items.slice(0, 5)
    .map((l) => ({ label: l.title, hint: parseLocation(l.location).city ?? "İlan", href: listingPath(l) }));
  return NextResponse.json(
    { items: [...suggestPages(q), ...listings] },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
