import type { NextRequest } from "next/server";
import { unsubscribe, verifyWebhook } from "@/lib/bulten";

/** Resend bildirimi: bültendeki bağlantıdan ayrılanlar ve şikâyet edenler panele de işlenir. */
export async function POST(req: NextRequest) {
  const body = await req.text();
  if (!verifyWebhook(req.headers, body)) return new Response(null, { status: 400 });

  let emails: unknown[] = [];
  try {
    const event = JSON.parse(body) as { type?: string; data?: { email?: unknown; unsubscribed?: unknown; to?: unknown } };
    if (event.type === "contact.updated" && event.data?.unsubscribed === true) emails = [event.data.email];
    if (event.type === "email.complained" && Array.isArray(event.data?.to)) emails = event.data.to;
  } catch {
    return new Response(null, { status: 400 });
  }
  try {
    for (const email of emails) if (typeof email === "string") await unsubscribe({ email }, true);
    return new Response(null, { status: 200 });
  } catch {
    return new Response(null, { status: 503 }); // Resend daha sonra yeniden dener
  }
}
