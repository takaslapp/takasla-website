import { NextResponse, type NextRequest } from "next/server";
import { submitToIndexNow } from "@/lib/indexnow";
import { listingPath } from "@/lib/taxonomy";

/**
 * Admin panel bir ilanı onayladığında / yayından kaldırdığında çağırır:
 * POST /api/indexnow  { "ilanlar": [{ "no": 50081134, "baslik": "MacBook Pro M4" }] }
 * Blog yazısı yayınlandığında / güncellendiğinde:
 * POST /api/indexnow  { "bloglar": ["esya-takasi-nedir-ve-nasil-yapilir"] }
 *
 * Yalnızca takaslapp.com/ilan/... ve /blog/... adresleri gönderilebilir; bu yüzden gizli anahtar gerekmez.
 * Kötüye kullanıma karşı IP başına dakikada sınırlı istek kabul edilir.
 */

const ALLOWED_ORIGINS = new Set(["https://admin.takaslapp.com", "http://localhost:8080", "http://localhost:3000"]);
const MAX_ITEMS = 50;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;
const hits = new Map<string, { count: number; reset: number }>();

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  h.count += 1;
  return h.count > MAX_REQUESTS_PER_WINDOW;
}

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req.headers.get("origin")) });
}

export async function POST(req: NextRequest) {
  const headers = corsHeaders(req.headers.get("origin"));
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400, headers });
  }

  const raw = (body as { ilanlar?: unknown })?.ilanlar;
  const blogs = (body as { bloglar?: unknown })?.bloglar;
  if (!Array.isArray(raw) && !Array.isArray(blogs)) {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400, headers });
  }

  const paths: string[] = [];
  for (const slug of Array.isArray(blogs) ? blogs.slice(0, MAX_ITEMS) : []) {
    if (typeof slug === "string" && slug.length <= 120 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      paths.push(`/blog/${slug}`);
    }
  }
  if (paths.length > 0) paths.push("/blog");
  for (const item of Array.isArray(raw) ? raw.slice(0, MAX_ITEMS) : []) {
    const no = Number((item as { no?: unknown })?.no);
    const baslik = (item as { baslik?: unknown })?.baslik;
    // İlan numaraları 8 hanelidir
    if (!Number.isInteger(no) || no < 10_000_000 || no > 99_999_999) continue;
    const title = typeof baslik === "string" ? baslik.slice(0, 200) : "";
    paths.push(listingPath({ listingNo: no, title }));
  }

  if (paths.length === 0) {
    return NextResponse.json({ ok: false, error: "no_valid_items" }, { status: 400, headers });
  }

  const status = await submitToIndexNow(paths);
  // IndexNow 200 veya 202 döner (202: anahtar henüz doğrulanıyor)
  const ok = status === 200 || status === 202;
  return NextResponse.json({ ok, submitted: paths.length, indexnow: status }, { status: ok ? 200 : 502, headers });
}
