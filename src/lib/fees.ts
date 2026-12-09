/**
 * TakasPara işlem bedeli kuralları: tek kaynak. "Nasıl çalışır", SSS, Hakkımızda ve ana sayfa
 * metinleri buradan beslenir; kural değişirse yalnızca bu dosya güncellenir.
 * Dayanak: Kullanım Koşulları, "Takas Teklifi İşlem Bedeli" ve "İlk Ücretsiz Takas Teklifi Hakkı".
 */
export const OFFER_FEE_TP = 10;

/** "Nasıl çalışır" ücret tablosu: ücretsiz ilk teklif ve ücretli teklif ayrı akışlar */
export const FEE_FLOWS: { title: string; note: string; rows: [string, string][] }[] = [
  {
    title: "İlk teklifin (ücretsiz)",
    note: "Hesabının ilk gönderdiği teklif için geçerlidir. Hak, teklif gönderildiği anda kullanılmış sayılır.",
    rows: [
      ["Teklifi gönderdiğinde", "Ücretsiz"],
      ["Teklif reddedilir, iptal edilir veya 24 saat dolarsa", "Ücretsiz hak geri gelmez"],
      [
        "Karşı taraf kabul ederse",
        `Kabul edenin kullanılmamış ilk ücretsiz hakkı varsa o kullanılır; yoksa kabul edenden ${OFFER_FEE_TP} TP`,
      ],
    ],
  },
  {
    title: "Sonraki teklifler",
    note: "İlk teklifinden sonra gönderdiğin her teklif için geçerlidir.",
    rows: [
      ["Teklifi gönderdiğinde", `${OFFER_FEE_TP} TP (gönderenden)`],
      ["Teklif reddedilir, iptal edilir veya 24 saat dolarsa", `Gönderenin ${OFFER_FEE_TP} TP'si iade edilir`],
      ["Karşı taraf kabul ederse", `${OFFER_FEE_TP} TP (kabul edenden)`],
      ["Kabulden sonra takas iptal edilirse", "İki tarafın bedeli de iade edilmez"],
    ],
  },
];
