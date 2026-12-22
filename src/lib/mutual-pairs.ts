import { canonicalText } from "./search";
import { wantsItem, type Swappable } from "./swap-match";
import { matchesTopic, TAKAS_TOPICS } from "./takas-topics";
import { isOpenToAnyOffer } from "./taxonomy";

type Pairable = Swappable & { imageUrl: string | null };

/** İstenen marka yazılmışsa karşıdaki üründe de geçmeli: "Sony kamera" isteyene Osmo gösterilmez. */
const BRANDS = ["sony", "canon", "nikon", "fujifilm", "samsung", "apple", "xiaomi", "huawei", "lenovo", "asus", "msi", "monster"];

const topicsOf = (title: string) => TAKAS_TOPICS.filter((t) => matchesTopic(title, t)).map((t) => t.slug);

function brandFits(wanted: string, title: string): boolean {
  const w = canonicalText(wanted);
  const asked = BRANDS.filter((b) => w.includes(` ${b} `));
  return asked.length === 0 || asked.some((b) => canonicalText(title).includes(` ${b} `));
}

/**
 * Birbirinin istediğini veren ilan çiftleri. Aynı tür ürünler (tablet ile tablet) atlanır,
 * her ilan en fazla bir çiftte yer alır. Aynı şehirdekiler önce gelir.
 */
export function mutualPairs<T extends Pairable>(listings: T[], limit: number, scan = 300): [T, T][] {
  const pool = listings
    .filter((l) => l.imageUrl && l.wantedItem && !isOpenToAnyOffer(l.wantedItem))
    .slice(0, scan)
    .map((l) => ({ l, topics: topicsOf(l.title), city: l.location.split(",")[0].trim() }));

  const wants = (a: T, b: T) => wantsItem(a.wantedItem, b.title) && brandFits(a.wantedItem!, b.title);
  const found: { pair: [T, T]; near: boolean; kind: string }[] = [];
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const a = pool[i];
      const b = pool[j];
      if (a.topics.length === 0 && b.topics.length === 0) continue;
      if (a.topics.some((t) => b.topics.includes(t))) continue;
      if (wants(a.l, b.l) && wants(b.l, a.l)) found.push({ pair: [a.l, b.l], near: a.city !== "" && a.city === b.city, kind: [a.topics[0], b.topics[0]].sort().join() });
    }
  }

  const used = new Set<number>();
  const out: [T, T][] = [];
  const kinds = new Set<string>();
  found.sort((x, y) => Number(y.near) - Number(x.near));
  // Önce her ürün ikilisinden bir çift, yer kalırsa tekrarlar
  for (const repeat of [false, true]) {
    for (const { pair, kind } of found) {
      if (out.length >= limit) return out;
      if (kinds.has(kind) !== repeat || pair.some((l) => used.has(l.listingNo))) continue;
      kinds.add(kind);
      pair.forEach((l) => used.add(l.listingNo));
      out.push(pair);
    }
  }
  return out;
}
