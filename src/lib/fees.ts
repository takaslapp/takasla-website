/**
 * TakasPara işlem bedeli kuralları: tek kaynak. "Nasıl çalışır", SSS, Hakkımızda ve ana sayfa
 * metinleri buradan beslenir; kural değişirse yalnızca bu dosya güncellenir.
 * Dayanak: Kullanım Koşulları, "Takas Teklifi İşlem Bedeli" ve "Ücretsiz İlk Takas Hakkı".
 */
export const OFFER_FEE_TP = 10;

/** "Nasıl çalışır" ücret tablosu: ücretsiz ilk takas ve sonraki takaslar ayrı akışlar */
export const FEE_FLOWS: { title: string; note: string; rows: [string, string][] }[] = [
  {
    title: "İlk takasın (ücretsiz)",
    note: "Hakkını teklif göndererek ya da gelen bir teklifi kabul ederek kullanabilirsin. Hak ancak teklif kabul edilince biter.",
    rows: [
      ["Teklifi gönderdiğinde", "Ücretsiz"],
      ["Teklif reddedilir, geri çekilir veya 3 gün dolarsa", "Ücretsiz hakkın geri gelir"],
      [
        "Karşı taraf kabul ederse",
        `Kabul edenin de ücretsiz hakkı varsa ücretsiz; yoksa kabul edenden ${OFFER_FEE_TP} TP`,
      ],
    ],
  },
  {
    title: "Sonraki takaslar",
    note: "Ücretsiz hakkın bittikten sonra ya da yanıt bekleyen ücretsiz bir teklifin varken geçerlidir.",
    rows: [
      ["Teklifi gönderdiğinde", `${OFFER_FEE_TP} TP (gönderenden)`],
      ["Teklif reddedilir, iptal edilir veya 3 gün dolarsa", `Gönderenin ${OFFER_FEE_TP} TP'si iade edilir`],
      ["Karşı taraf kabul ederse", `${OFFER_FEE_TP} TP (kabul edenden, ücretsiz hakkı yoksa)`],
      ["Kabulden sonra takas iptal edilirse", "İki tarafın bedeli de iade edilmez"],
    ],
  },
];
