import { canonicalText, searchListings, type Searchable } from "./search";
import { matchesTopic, TAKAS_TOPICS } from "./takas-topics";
import { isOpenToAnyOffer } from "./taxonomy";

/** Takas eşleştirici: "elimde X var, Y istiyorum" bilgisini ilanların iki yönüyle karşılaştırır. */
export interface Swappable extends Searchable {
  listingNo: number;
  wantedItem: string | null;
}

/** Tek başına ürün anlatmayan kelimeler: ortak olmaları eşleşme sayılmaz. */
const GENERIC = new Set(
  "adet tane set seti model marka sifir temiz yeni orijinal orjinal kutulu garantili faturali siyah beyaz gri mavi kirmizi yesil mini max pro plus ultra lite combo slim akilli elektrikli kablosuz takas takasa olur olabilir veya yada icin ile var vb gibi her sey seyler".split(" "),
);

/** Dar konu → onu kapsayan genel konu. "iPhone" isteyen kişiye herhangi bir telefon uymaz. */
const NARROW: Record<string, string> = { telefon: "iphone", laptop: "macbook" };
/** Çok farklı ürünleri kapsayan konular: yalnızca adı açıkça yazılmışsa eşleşir ("Hot Wheels" isteyene Lego uymaz). */
const BROAD = new Set(["kiyafet", "oyuncak"]);
const CONSOLES = ["ps5", "ps4", "xbox", "nintendo-switch"];

/** "Karşılığında" alanı, eldeki ürünü kapsıyor mu? */
export function wantsItem(wanted: string | null, have: string): boolean {
  if (!wanted || !have.trim()) return false;
  const w = canonicalText(wanted);
  const h = canonicalText(have);
  const inHave = new Set(TAKAS_TOPICS.filter((t) => matchesTopic(h, t)).map((t) => t.slug));
  const inWanted = new Set(TAKAS_TOPICS.filter((t) => matchesTopic(w, t)).map((t) => t.slug));

  for (const slug of inHave) {
    if (!inWanted.has(slug)) continue;
    if (BROAD.has(slug) && !w.includes(` ${slug} `)) continue;
    const narrow = NARROW[slug];
    if (narrow && inWanted.has(narrow) && !inHave.has(narrow) && !w.includes(` ${slug} `)) continue;
    return true;
  }
  if (/ konsol/.test(w) && CONSOLES.some((c) => inHave.has(c))) return true;
  if (/ bilgisayar/.test(w) && !w.includes(" masaustu ") && inHave.has("laptop")) return true;
  // Konusu bilinen iki farklı ürün (ör. iPhone ile telefon kılıfı) ortak kelimeyle eşleşmesin.
  const sharesBroad = [...BROAD].some((s) => inHave.has(s) && inWanted.has(s));
  if (!sharesBroad && inHave.size > 0 && inWanted.size > 0) return false;

  const words = w.trim().split(" ");
  return h
    .trim()
    .split(" ")
    .some((t) => t.length >= 3 && !/^\d+$/.test(t) && !GENERIC.has(t) && words.some((x) => x.startsWith(t)));
}

export interface SwapMatches<T> {
  /** İstediğin ürünü veriyor ve elindekini istiyor */
  mutual: T[];
  /** İstediğin ürünü veriyor, her teklife açık */
  open: T[];
  /** İstediğin ürünü veriyor ama karşılığında başka bir şey yazmış ya da hiç yazmamış */
  other: T[];
  /** Elindekini istiyor ama verdiği ürün istediğinden farklı */
  wanting: T[];
}

export function matchSwaps<T extends Swappable>(listings: T[], have: string, want: string): SwapMatches<T> {
  // Yalnızca başlıkta aranır: açıklamada geçen ürün, verilen ürün değildir.
  const byTitle = listings.map((l) => ({ title: l.title, location: "", ref: l }));
  const offered = want.trim() ? searchListings(byTitle, want).items.map((x) => x.ref) : [];
  const offeredNos = new Set(offered.map((l) => l.listingNo));
  const wantsMine = (l: T) => wantsItem(l.wantedItem, have);
  const mutual = offered.filter(wantsMine);
  const rest = offered.filter((l) => !wantsMine(l));
  return {
    mutual,
    open: rest.filter((l) => isOpenToAnyOffer(l.wantedItem)),
    other: rest.filter((l) => !isOpenToAnyOffer(l.wantedItem)),
    wanting: listings.filter((l) => !offeredNos.has(l.listingNo) && wantsMine(l)),
  };
}
