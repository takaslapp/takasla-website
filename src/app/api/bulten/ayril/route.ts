import type { NextRequest } from "next/server";
import { readToken, unsubscribe } from "@/lib/bulten";
import { resultRedirect } from "@/lib/bulten-result";

/**
 * Bültenden ayrılma. İki yerden çağrılır:
 *  - Ayrılma sayfasındaki düğme (form gövdesinde t)
 *  - E-posta uygulamalarının "abonelikten çık" düğmesi (adreste t, RFC 8058)
 */
export async function POST(req: NextRequest) {
  const oneClick = req.nextUrl.searchParams.get("t");
  const form = oneClick ? null : await req.formData().catch(() => null);
  const id = readToken("ayril", oneClick ?? form?.get("t"));
  if (!id) return oneClick ? new Response(null, { status: 400 }) : resultRedirect("gecersiz");
  try {
    await unsubscribe({ id });
    return oneClick ? new Response(null, { status: 200 }) : resultRedirect("ayrildi");
  } catch {
    return oneClick ? new Response(null, { status: 503 }) : resultRedirect("hata");
  }
}
