import type { NextRequest } from "next/server";
import { confirm, readToken } from "@/lib/bulten";
import { resultRedirect } from "@/lib/bulten-result";

/** Onay sayfasındaki düğme. E-posta tarayıcıları bağlantıyı açsa bile onay ancak düğmeyle olur. */
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const id = readToken("onay", form?.get("t"));
  if (!id) return resultRedirect("gecersiz");
  try {
    return resultRedirect((await confirm(id)) ? "onaylandi" : "gecersiz");
  } catch {
    return resultRedirect("hata");
  }
}
