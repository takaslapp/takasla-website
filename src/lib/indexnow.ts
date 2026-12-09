import "server-only";

/**
 * IndexNow: Bing, Yandex, Seznam, Naver vb. arama motorlarına "bu sayfa değişti" bildirimi.
 * Anahtar herkese açıktır (protokol gereği /public/<anahtar>.txt olarak yayınlanır); gizli değildir.
 * Google IndexNow'u desteklemez; Google yeni sayfaları sitemap'ten okur.
 */
export const INDEXNOW_KEY = "f73b41a8e562b575e6d14481d7456e36";
const HOST = "takaslapp.com";
const BASE_URL = `https://${HOST}`;

/** Yalnızca bu sitenin adreslerini gönderir; döndürdüğü değer IndexNow'un HTTP durum kodudur. */
export async function submitToIndexNow(paths: string[]): Promise<number | null> {
  const urlList = [...new Set(paths)]
    .filter((p) => p.startsWith("/") && !p.startsWith("//"))
    .map((p) => `${BASE_URL}${p}`);
  if (urlList.length === 0) return null;

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.status;
  } catch {
    return null;
  }
}
