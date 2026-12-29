export const BULTEN_RESULTS = {
  onaylandi: { title: "Kaydın tamam", text: "Takasla bültenine katıldın. Öne çıkan ilanlar ve yeni rehberler e-postana gelecek." },
  ayrildi: { title: "Bültenden ayrıldın", text: "Bundan sonra bülten e-postası almayacaksın. Fikrini değiştirirsen sayfanın altındaki formdan yeniden kaydolabilirsin." },
  gecersiz: { title: "Bağlantı geçersiz", text: "Bağlantının süresi dolmuş ya da eksik kopyalanmış olabilir. Sayfanın altındaki formdan yeniden kaydolabilirsin." },
  hata: { title: "Şu an tamamlanamadı", text: "Kısa süreli bir sorun oldu. Birkaç dakika sonra e-postadaki bağlantıyı yeniden aç." },
} as const;

export type BultenResult = keyof typeof BULTEN_RESULTS;

/** Göreli adres: vekil sunucu arkasında da doğru alan adında kalır. */
export function resultRedirect(result: BultenResult): Response {
  return new Response(null, { status: 303, headers: { Location: `/bulten/durum?s=${result}`, "Cache-Control": "no-store" } });
}
