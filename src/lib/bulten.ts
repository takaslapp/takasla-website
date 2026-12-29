import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { absoluteUrl } from "./site";
import { SUPABASE_URL, supabaseHeaders } from "./supabase-rest";

/**
 * Bülten: kayıt → onay e-postası → onay → Resend kişi listesi. Yalnızca sunucuda çalışır.
 * Veritabanı tarafı: takasla-admin-panel/supabase_bulten.sql
 *
 * Sunucu ayarları (Coolify):
 *  BULTEN_SECRET          SQL dosyasının ilk çalıştırmada gösterdiği şifre
 *  RESEND_API_KEY         Resend anahtarı (Full access: kişi listesine ekleyebilmek için)
 *  RESEND_WEBHOOK_SECRET  Resend'deki ayrılmaları panele işlemek için
 *  RESEND_SEGMENT_ID      (isteğe bağlı) abonelerin ekleneceği Resend segmenti
 *  BULTEN_FROM            (isteğe bağlı) gönderen adı ve adresi
 */
const secret = () => process.env.BULTEN_SECRET || "";
const resendKey = () => process.env.RESEND_API_KEY || "";

export const isBultenReady = () => Boolean(secret() && resendKey());

/** Kişinin formda onayladığı metnin sürümü; metin değişirse güncellenmeli. */
export const CONSENT_VERSION = "2026-12-29";

const CONFIRM_TTL_DAYS = 7;

/* ------------------------------------------------------------------ */
/* Veritabanı                                                           */
/* ------------------------------------------------------------------ */

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...supabaseHeaders() },
    body: JSON.stringify({ p_secret: secret(), ...args }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${fn} HTTP ${res.status}`);
  const text = await res.text();
  const data: unknown = text ? JSON.parse(text) : [];
  return Array.isArray(data) ? (data as T[]) : [];
}

/* ------------------------------------------------------------------ */
/* Bağlantı imzaları: e-posta adresi bağlantıda görünmez               */
/* ------------------------------------------------------------------ */

type LinkKind = "onay" | "ayril";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const sign = (kind: LinkKind, id: string, exp: number) =>
  createHmac("sha256", secret()).update(`${kind}.${id}.${exp}`).digest("base64url");

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** exp = 0: süresiz (ayrılma bağlantısı) */
export function createToken(kind: LinkKind, id: string): string {
  const exp = kind === "onay" ? Math.floor(Date.now() / 1000) + CONFIRM_TTL_DAYS * 86400 : 0;
  return `${id}.${exp}.${sign(kind, id, exp)}`;
}

export function readToken(kind: LinkKind, token: unknown): string | null {
  if (!secret() || typeof token !== "string" || token.length > 200) return null;
  const [id, rawExp, mac, extra] = token.split(".");
  if (extra !== undefined || !UUID.test(id ?? "") || !/^\d{1,12}$/.test(rawExp ?? "") || !mac) return null;
  const exp = Number(rawExp);
  if (!safeEqual(mac, sign(kind, id, exp))) return null;
  if (kind === "onay" ? exp * 1000 < Date.now() : exp !== 0) return null;
  return id;
}

/* ------------------------------------------------------------------ */
/* Resend                                                               */
/* ------------------------------------------------------------------ */

/** Yayında console kapalıdır (next.config removeConsole); bülten hataları Coolify kayıtlarında görünsün. */
export function logError(message: string): void {
  process.stderr.write(`[bulten] ${message}\n`);
}

async function resend(method: "POST" | "PATCH", path: string, body?: unknown, headers: Record<string, string> = {}): Promise<boolean> {
  try {
    const res = await fetch(`https://api.resend.com${path}`, {
      method,
      headers: { Authorization: `Bearer ${resendKey()}`, "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    // Kişisel bilgi kayda yazılmaz: yalnızca işlem türü, durum kodu ve Resend'in hata adı (ör. restricted_api_key).
    if (!res.ok) {
      const error: { name?: unknown } | null = await res.json().catch(() => null);
      const name = typeof error?.name === "string" ? error.name.replace(/[^\w-]/g, "").slice(0, 60) : "";
      logError(`Resend ${method} ${path.split("/")[1]} HTTP ${res.status} ${name}`);
    }
    return res.ok;
  } catch {
    logError(`Resend ${method} ${path.split("/")[1]} ulaşılamadı`);
    return false;
  }
}

function confirmationEmail(confirmUrl: string, unsubscribeUrl: string) {
  const text = [
    "Merhaba,",
    "",
    "Takasla bültenine kaydolmak için aşağıdaki bağlantıyı aç ve kaydını onayla:",
    confirmUrl,
    "",
    `Bağlantı ${CONFIRM_TTL_DAYS} gün geçerlidir. Bu isteği sen yapmadıysan bir şey yapmana gerek yok; onaylamadıkça bülten gönderilmez.`,
    "",
    `Bülten istemiyorum: ${unsubscribeUrl}`,
    "Takasla · Esenler Mah., Horasan Sok., Görgülü Center No:4/4, Selçuklu / Konya",
  ].join("\n");
  const html = `<!doctype html><html lang="tr"><body style="margin:0;background:#f6f7f5;font-family:Arial,Helvetica,sans-serif;color:#141614">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px">
<tr><td style="padding:32px 32px 0"><img src="${absoluteUrl("/images/takasla-icon.jpg")}" width="52" height="52" alt="Takasla" style="display:block;border-radius:12px"></td></tr>
<tr><td style="padding:20px 32px 0"><h1 style="margin:0;font-size:22px;line-height:1.3">Bülten kaydını onayla</h1>
<p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#3d4a43">Öne çıkan ilanlar ve yeni takas rehberleri e-postana gelsin istiyorsan son bir adım kaldı.</p></td></tr>
<tr><td style="padding:24px 32px 0"><a href="${confirmUrl}" style="display:inline-block;background:#bef349;color:#1f3a0c;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 28px;border-radius:999px">Kaydımı onayla</a></td></tr>
<tr><td style="padding:24px 32px 32px"><p style="margin:0;font-size:13px;line-height:1.6;color:#5f6661">Bağlantı ${CONFIRM_TTL_DAYS} gün geçerlidir. Bu isteği sen yapmadıysan bir şey yapmana gerek yok; onaylamadıkça bülten gönderilmez.</p></td></tr>
</table>
<p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:1.6;color:#5f6661">Takasla · Esenler Mah., Horasan Sok., Görgülü Center No:4/4, Selçuklu / Konya<br><a href="${unsubscribeUrl}" style="color:#5f6661">Bülten istemiyorum</a></p>
</td></tr></table></body></html>`;
  return { text, html };
}

/* ------------------------------------------------------------------ */
/* İşlemler                                                             */
/* ------------------------------------------------------------------ */

export const isEmail = (v: string) => v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

/** Kayıt isteği. Adresin zaten abone olup olmadığı dışarıya söylenmez. */
export async function subscribe(email: string, source: string): Promise<"ok" | "send_failed"> {
  const [row] = await rpc<{ id: string; should_send: boolean }>("newsletter_subscribe", {
    p_email: email,
    p_consent_version: CONSENT_VERSION,
    p_source: source,
  });
  if (!row) throw new Error("newsletter_subscribe boş döndü");
  if (!row.should_send) return "ok";

  const unsubscribeToken = createToken("ayril", row.id);
  const { text, html } = confirmationEmail(
    absoluteUrl(`/bulten/onay?t=${createToken("onay", row.id)}`),
    absoluteUrl(`/bulten/ayril?t=${unsubscribeToken}`),
  );
  const sent = await resend("POST", "/emails", {
    from: process.env.BULTEN_FROM || "Takasla <bulten@takaslapp.com>",
    to: [email],
    reply_to: "destek@takaslapp.com",
    subject: "Takasla bülten kaydını onayla",
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${absoluteUrl(`/api/bulten/ayril?t=${unsubscribeToken}`)}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  if (sent) return "ok";
  await rpc("newsletter_send_failed", { p_id: row.id }).catch(() => {});
  return "send_failed";
}

/** Onay. Resend'e aktarma başarısız olsa da onay geçerlidir; panelde "aktarılmadı" görünür. */
export async function confirm(id: string): Promise<boolean> {
  const [row] = await rpc<{ email: string; synced: boolean }>("newsletter_confirm", { p_id: id });
  if (!row) return false;
  if (!row.synced) {
    const segment = process.env.RESEND_SEGMENT_ID;
    const contact = `/contacts/${encodeURIComponent(row.email)}`;
    let ok = await resend("POST", "/contacts", {
      email: row.email,
      unsubscribed: false,
      ...(segment ? { segments: [{ id: segment }] } : {}),
    });
    // Kişi listede zaten varsa yalnızca aboneliği açılır.
    if (!ok) {
      ok = await resend("PATCH", contact, { unsubscribed: false });
      if (ok && segment) ok = await resend("POST", `${contact}/segments/${encodeURIComponent(segment)}`);
    }
    if (ok) await rpc("newsletter_mark_synced", { p_id: id }).catch(() => {});
  }
  return true;
}

export async function unsubscribe(by: { id: string } | { email: string }, fromResend = false): Promise<void> {
  const [row] = await rpc<{ email: string }>("newsletter_unsubscribe", "id" in by ? { p_id: by.id } : { p_email: by.email });
  if (row && !fromResend) await resend("PATCH", `/contacts/${encodeURIComponent(row.email)}`, { unsubscribed: true });
}

/** Resend (Svix) bildirim imzası: HMAC-SHA256(id.zaman.gövde), en çok 5 dakikalık. */
export function verifyWebhook(headers: Headers, body: string): boolean {
  const key = process.env.RESEND_WEBHOOK_SECRET || "";
  const id = headers.get("svix-id");
  const ts = headers.get("svix-timestamp");
  const signatures = headers.get("svix-signature");
  if (!key || !id || !ts || !signatures || !(Math.abs(Date.now() / 1000 - Number(ts)) < 300)) return false;
  const expected = createHmac("sha256", Buffer.from(key.replace(/^whsec_/, ""), "base64")).update(`${id}.${ts}.${body}`).digest("base64");
  return signatures.split(" ").some((s) => s.startsWith("v1,") && safeEqual(s.slice(3), expected));
}
