import { notFound, permanentRedirect, redirect } from "next/navigation";
import { getListingByNo } from "@/lib/listings";
import { appStoreLink } from "@/lib/store-links";
import { listingPath } from "@/lib/taxonomy";

/**
 * Uygulamadan paylaşılan kısa linkler (/i/12345678).
 * Uygulama yüklüyse iOS Universal Link uygulamayı açar; tarayıcıda ise
 * kalıcı olarak kanonik ilan sayfasına (/ilan/<baslik>-<no>) yönlendirilir.
 *
 * ?teklif=<kaynak>: iPhone'daki "Teklif ver" düğmesi. İstek buraya ulaştıysa uygulama yüklü
 * değildir; ziyaretçi az önceki ilan sayfasına geri dönmek yerine App Store'a gider.
 */
export default async function ShortListingLink({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ teklif?: string | string[] }>;
}) {
  const { code } = await params;
  if (!/^[0-9]{8}$/.test(code.trim())) notFound();
  const { teklif } = await searchParams;
  if (typeof teklif === "string" && /^[a-z0-9_-]{1,30}$/.test(teklif)) redirect(appStoreLink(teklif));
  const listing = await getListingByNo(Number(code));
  if (!listing) notFound();
  permanentRedirect(listingPath(listing));
}
