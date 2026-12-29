import type { Metadata } from "next";
import type { Listing } from "./listings";

/**
 * Google'a sunulan sayfalar (29 Aralık 2026).
 *
 * Google sitenin yeni ve benzer sayfalarını dizine almadığı için önce yalnızca en dolu sayfalar
 * sunulur. Diğer sayfalar ziyaretçilere, Bing'e ve Yandex'e açıktır; yalnızca Google'a kapalıdır.
 * Dizine alınan sayfa sayısı arttıkça aşağıdaki listelere ekleme yapılarak kademeli açılır.
 * Listeler elle tutulur: ilan sayısı her gün değiştiği için sayfalar açılıp kapanmasın.
 */
export const GOOGLE_CITIES = new Set(["istanbul", "ankara", "izmir", "konya", "sakarya", "bursa"]);

export const GOOGLE_CATEGORIES = new Set([
  "elektronik-teknoloji",
  "hobi-muzik-koleksiyon",
  "giyim-moda",
  "oyun-konsol",
  "spor-doga-outdoor",
  "ev-yasam-dekorasyon",
]);

export const GOOGLE_TOPICS = new Set([
  "telefon",
  "iphone",
  "ps5",
  "ps4",
  "laptop",
  "bilgisayar",
  "tablet",
  "drone",
  "fotograf-makinesi",
  "bisiklet",
  "elektrikli-scooter",
  "kulaklik",
  "kiyafet",
  "oyuncak",
]);

/** Yalnızca Google'a kapalı; bağlantıları takip edilir. */
export const HIDDEN_FROM_GOOGLE: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: { index: false, follow: true },
};

/** Kendi başına yeterli bilgi veren ilan: ayrıntılı açıklama ve en az üç fotoğraf. */
export function isStrongListing(l: Pick<Listing, "description" | "images">): boolean {
  return l.description.length >= 300 && l.images.length >= 3;
}
