import { NextResponse, type NextRequest } from "next/server";
import { isBultenReady, isEmail, logError, subscribe } from "@/lib/bulten";

/** Bülten kaydı: POST /api/bulten { eposta, onay, sayfa, web } */

const WINDOW_MS = 10 * 60_000;
const MAX_REQUESTS = 5;
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  h.count += 1;
  return h.count > MAX_REQUESTS;
}

// 502 ve 504 kullanılmaz: Cloudflare bu yanıtları kendi hata sayfasıyla değiştirir, mesaj ziyaretçiye ulaşmaz.
const reply = (status: number, mesaj: string) =>
  NextResponse.json({ ok: status === 200, mesaj }, { status, headers: { "Cache-Control": "no-store" } });

const SUCCESS = "E-postanı kontrol et: gönderdiğimiz bağlantıyla kaydını onayla. Gelen kutunda yoksa Tanıtımlar ve gereksiz klasörlerine bak.";

export async function POST(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") && req.headers.get("sec-fetch-site") !== "same-origin") return reply(403, "İstek reddedildi.");
  if (!isBultenReady()) return reply(503, "Bülten kaydı şu an alınamıyor. Biraz sonra tekrar dene.");

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (rateLimited(ip)) return reply(429, "Çok fazla deneme yapıldı. 10 dakika sonra tekrar dene.");

  let body: { eposta?: unknown; onay?: unknown; sayfa?: unknown; web?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return reply(400, "Geçersiz istek.");
  }
  // Gizli alan: insanlar görmez, dolduran bottur. Bota başarılı görünür.
  if (typeof body?.web === "string" && body.web) return reply(200, SUCCESS);

  const email = typeof body?.eposta === "string" ? body.eposta.trim().toLowerCase() : "";
  if (!isEmail(email)) return reply(400, "Geçerli bir e-posta adresi yaz.");
  if (body?.onay !== true) return reply(400, "Devam etmek için onay kutusunu işaretle.");
  const page = typeof body.sayfa === "string" && /^\/[\w\-/]{0,150}$/.test(body.sayfa) ? body.sayfa : "";

  try {
    const result = await subscribe(email, page);
    return result === "ok" ? reply(200, SUCCESS) : reply(500, "Onay e-postası gönderilemedi. Biraz sonra tekrar dene.");
  } catch (e) {
    logError(`kayıt: ${e instanceof Error ? e.message : "hata"}`);
    return reply(500, "Bülten kaydı şu an alınamıyor. Biraz sonra tekrar dene.");
  }
}
