import type { Listing } from "./listings";
import { matchesTopic, normalizeText, topicBySlug } from "./takas-topics";
import { isOpenToAnyOffer, listingPath, parseLocation } from "./taxonomy";

/** Liste altındaki bilgi bölümü; metin ve isteğe bağlı ilan bağlantıları. */
export interface InfoSection {
  heading: string;
  text: string;
  links?: { href: string; label: string }[];
}

/** Özet cümlelerinde kullanılan ürün grupları. Aynı ürün iki grupta sayılmasın diye sıra önemlidir. */
const PRODUCTS: { label: string; topics: string[]; words?: string[] }[] = [
  { label: "telefon", topics: ["telefon"] },
  { label: "laptop", topics: ["laptop"] },
  { label: "tablet", topics: ["tablet"] },
  { label: "drone", topics: ["drone"] },
  { label: "oyun konsolu", topics: ["ps5", "ps4", "xbox", "nintendo-switch"], words: ["konsol"] },
  { label: "kamera", topics: ["fotograf-makinesi"] },
  { label: "bisiklet", topics: ["bisiklet"] },
  { label: "elektrikli scooter", topics: ["elektrikli-scooter"] },
  { label: "akıllı saat", topics: ["akilli-saat"] },
  { label: "kulaklık", topics: ["kulaklik"] },
];

type Item = Pick<Listing, "listingNo" | "title" | "wantedItem" | "location" | "category" | "imageUrl">;
type Count = [string, number];

function tally(values: (string | null | undefined)[]): Count[] {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
}

function productsIn(text: string | null): string[] {
  if (!text) return [];
  return PRODUCTS.filter(
    (p) =>
      p.topics.some((s) => matchesTopic(text, topicBySlug(s)!)) ||
      p.words?.some((w) => normalizeText(text).includes(` ${w}`)),
  ).map((p) => p.label);
}

/** "telefon (7), laptop (4) ve drone (2)" */
function list(counts: Count[], max: number): string {
  const parts = counts.slice(0, max).map(([name, n]) => `${name} (${n})`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} ve ${parts[parts.length - 1]}` : (parts[0] ?? "");
}

const atLeast = (counts: Count[], n: number) => counts.filter(([, c]) => c >= n);

/** İlan sahiplerinin karşılığında ne istediği. Söyleyecek kadar veri yoksa boş döner. */
function wantedText(items: Item[]): string {
  const open = items.filter((l) => isOpenToAnyOffer(l.wantedItem)).length;
  const wanted = atLeast(tally(items.filter((l) => !isOpenToAnyOffer(l.wantedItem)).flatMap((l) => productsIn(l.wantedItem))), 2);
  return [
    open >= 2 ? `${items.length} ilanın ${open} tanesi her teklife açık.` : "",
    wanted.length > 0 ? `Belirli bir ürün isteyenlerin en çok yazdıkları: ${list(wanted, 4)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** "Teklifler değerlendirilir", "elektronik şeyler olabilir" gibi ürün belirtmeyen istekler örnek olmaz. */
const VAGUE = /teklif|değerlendir|düşün|olabilir|yapabil|eş ?değer|olur|şey|farketmez/i;

/** Karşılığında belirli ve farklı türde bir ürün isteyen gerçek ilanlardan örnekler. */
function examples(items: Item[], max = 4): InfoSection[] {
  const seen = new Set<string>();
  const links = items
    .filter((l) => l.imageUrl && l.wantedItem && !isOpenToAnyOffer(l.wantedItem))
    .filter((l) => l.title.length <= 45 && l.wantedItem!.length >= 3 && l.wantedItem!.length <= 40)
    .filter((l) => !VAGUE.test(l.wantedItem!.toLocaleLowerCase("tr")))
    .filter((l) => {
      const given = productsIn(l.title);
      const key = normalizeText(l.title);
      if (seen.has(key) || key.includes(normalizeText(l.wantedItem!)) || productsIn(l.wantedItem).some((p) => given.includes(p))) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max)
    .map((l) => ({ href: listingPath(l), label: `${l.title} → ${l.wantedItem}` }));
  if (links.length < 2) return [];
  return [{ heading: "Yayındaki takas örnekleri", text: "Solda verilen ürün, sağda karşılığında istenen:", links }];
}

const section = (heading: string, text: string): InfoSection[] => (text ? [{ heading, text }] : []);

export function citySummary(cityName: string, inCity: string, items: Item[]): InfoSection[] {
  if (items.length < 3) return [];
  const categories = atLeast(tally(items.map((l) => l.category)), 2);
  const districts = tally(items.map((l) => parseLocation(l.location).district));
  const text = [
    `Şu an ${cityName} ilinde ${items.length} takas ilanı yayında.`,
    categories.length > 0 ? `En çok ilan olan kategoriler: ${list(categories, 3)}.` : "",
    districts.length > 1 ? `İlçelere göre: ${list(districts, 5)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return [
    ...section(`${inCity} neler takas ediliyor?`, text),
    ...section(`${inCity} ilan sahipleri ne istiyor?`, wantedText(items)),
    ...examples(items),
  ];
}

export function categorySummary(items: Item[]): InfoSection[] {
  if (items.length < 3) return [];
  const cities = atLeast(tally(items.map((l) => parseLocation(l.location).city)), 2);
  const text = `Bu kategoride şu an ${items.length} ilan yayında.${cities.length > 1 ? ` En çok ilan olan şehirler: ${list(cities, 4)}.` : ""}`;
  return [
    ...section("Bu kategoride şu an ne var?", text),
    ...section("İlan sahipleri karşılığında ne istiyor?", wantedText(items)),
    ...examples(items),
  ];
}

/** Ürün sayfası: ürünü verenler ne istiyor, ürünü isteyenler ne veriyor. */
export function topicSummary(product: string, own: Item[], wanting: Item[]): InfoSection[] {
  const cities = atLeast(tally(own.map((l) => parseLocation(l.location).city)), 2);
  const offered = atLeast(tally(wanting.flatMap((l) => productsIn(l.title))), 2);
  const givers = own.length >= 3 ? [wantedText(own), cities.length > 1 ? `En çok ilan olan şehirler: ${list(cities, 3)}.` : ""].filter(Boolean).join(" ") : "";
  const seekers =
    wanting.length >= 3
      ? `Karşılığında ${product} isteyen ${wanting.length} ilan var.${offered.length > 0 ? ` Bu ilanlarda en çok verilen ürünler: ${list(offered, 4)}.` : ""}`
      : "";
  const title = product.charAt(0) === "i" && product.charAt(1) === "P" ? product : product.charAt(0).toLocaleUpperCase("tr") + product.slice(1);
  return [
    ...section(`Elindeki ${product} için ne istiyorlar?`, givers),
    ...section(`${title} isteyenler ne veriyor?`, seekers),
    ...examples([...own, ...wanting]),
  ];
}
