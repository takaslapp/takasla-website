import { matchesTopic, normalizeText, TAKAS_TOPICS, topicBySlug, type TakasTopic } from "./takas-topics";
import { CATEGORY_LIST, CITY_LIST } from "./taxonomy";

/**
 * Site içi arama. Veritabanındaki arama yalnızca birebir metin parçası bulur ("kulaklik" → 0 sonuç);
 * burada Türkçe karakter, ünsüz yumuşaması (kulaklık → kulaklığı), eş anlamlılar, şehir adı ve
 * küçük yazım hataları da tanınır. Saf fonksiyonlardır; veri erişimi yapmaz.
 */
export interface Searchable {
  title: string;
  description?: string;
  category?: string;
  location: string;
}

/** Yaygın yazılışlar → tek biçim. Hem aramaya hem ilan metnine uygulanır (normalleştirilmiş metinde). */
const ALIASES: [RegExp, string][] = [
  [/ play station /g, " playstation "],
  [/ (?:playstation|ps) ([1-5]) /g, " ps$1 "],
  [/ (?:ayfon|ayfone|iphon|i phone) /g, " iphone "],
  [/ (?:dizustu bilgisayar|dizustu|notebook|leptop|labtop) /g, " laptop "],
  [/ (?:dron|dronlar|dronlari|dronelar|dronu) /g, " drone "],
  [/ (?:cep telefonu|cep telefonlari|telefonlar|telefonu) /g, " telefon "],
  [/ (?:televizyon|televizyonu) /g, " tv "],
  [/ (?:mac book) /g, " macbook "],
  [/ (?:puset) /g, " bebek arabasi "],
  [/ (?:swich) /g, " switch "],
  [/ (?:hot whells|hot weels|hotwheels) /g, " hot wheels "],
];

/** Normalleştirilmiş, eş anlamlıları birleştirilmiş metin; başında ve sonunda boşluk vardır. */
export function canonicalText(s: string): string {
  let t = normalizeText(s);
  for (const [re, to] of ALIASES) t = t.replace(re, to);
  return t;
}

const tokensOf = (canonical: string) => canonical.trim().split(" ").filter(Boolean);

/** Aramada anlam taşımayan kelimeler */
const NOISE = new Set(
  "takas takasi takaslik takasli takasla ilan ilani ilanlar ilanlari satilik ikinci el ve veya ya da de ta te ile icin bir var ariyorum istiyorum".split(" "),
);

const CITY_SLUGS = new Set(CITY_LIST.map((c) => c.slug));

/** "istanbulda", "konyadaki" → il slug'ı */
function cityToken(token: string): string | null {
  if (CITY_SLUGS.has(token)) return token;
  const bare = token.replace(/(?:da|de|ta|te)(?:ki)?$/, "");
  return bare !== token && CITY_SLUGS.has(bare) ? bare : null;
}

/** Konu adlarının aramada geçebilecek diğer biçimleri */
const TOPIC_WORDS: [string, string][] = [
  ...TAKAS_TOPICS.map((t): [string, string] => [canonicalText(t.name), t.slug]),
  [" kamera ", "fotograf-makinesi"],
  [" scooter ", "elektrikli-scooter"],
  [" pc ", "bilgisayar"],
  [" nintendo ", "nintendo-switch"],
];
TOPIC_WORDS.sort((a, b) => b[0].length - a[0].length);

/** Arama metnindeki ürün konuları ve geriye kalan kelimeler */
function parseQuery(canonical: string): { topics: { topic: TakasTopic; words: string }[]; tokens: string[] } {
  let rest = canonical;
  const topics: { topic: TakasTopic; words: string }[] = [];
  for (const [words, slug] of TOPIC_WORDS) {
    if (!rest.includes(words)) continue;
    const topic = topicBySlug(slug);
    if (!topic) continue;
    topics.push({ topic, words });
    rest = rest.replace(words, " ");
  }
  const all = tokensOf(rest);
  const meaningful = all.filter((t) => !NOISE.has(t));
  return { topics, tokens: meaningful.length || topics.length ? meaningful : all };
}

/** Kelime başı eşleşmesi; son harfteki yumuşamayı da dener (kulaklik → kulaklig-i, kitap → kitab-i). */
function wordMatch(words: string[], token: string): boolean {
  if (token.length <= 2 || /^\d+$/.test(token)) return words.includes(token);
  const soft = { k: "g", p: "b", t: "d" }[token.slice(-1)];
  const alt = soft && token.length >= 4 ? token.slice(0, -1) + soft : null;
  return words.some((w) => w.startsWith(token) || (alt !== null && w.startsWith(alt)));
}

interface Indexed<T> {
  item: T;
  title: string[];
  titleText: string;
  description: string[];
  category: string[];
  location: string[];
}

function indexOf<T extends Searchable>(item: T): Indexed<T> {
  const titleText = canonicalText(item.title);
  const title = tokensOf(titleText);
  // "ps5" yazan ilan "playstation" aramasında da çıksın
  if (title.some((w) => /^ps[1-5]$/.test(w))) title.push("playstation");
  return {
    item,
    title,
    titleText,
    description: tokensOf(canonicalText(item.description ?? "")),
    category: tokensOf(canonicalText(item.category ?? "")),
    location: tokensOf(normalizeText(item.location)),
  };
}

/** 0 = eşleşmedi. Bütün kelimelerin eşleşmesi gerekir. */
function scoreOf<T extends Searchable>(d: Indexed<T>, q: ReturnType<typeof parseQuery>): number {
  let score = 0;
  for (const { topic, words } of q.topics) {
    if (d.titleText.includes(words)) score += 12;
    else if (matchesTopic(d.item.title, topic)) score += 10;
    else return 0;
  }
  for (const token of q.tokens) {
    const city = cityToken(token);
    if (city) {
      if (d.location[0] === city || d.title.includes(city)) score += 6;
      else return 0;
    } else if (wordMatch(d.title, token)) score += 10;
    else if (d.location.includes(token)) score += 6;
    else if (wordMatch(d.category, token)) score += 3;
    else if (wordMatch(d.description, token)) score += 2;
    else return 0;
  }
  return score;
}

/** Bitişik harf değişimini tek hata sayan düzenleme uzaklığı; sınırı aşınca erken döner. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    if (Math.min(...cur) > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** Hiçbir ilanda geçmeyen kelimeyi, sitede geçen en yakın kelimeyle değiştirir. Değişiklik yoksa null. */
function correct<T>(canonical: string, docs: Indexed<T>[]): string | null {
  const vocab = new Map<string, number>();
  const add = (w: string, n: number) => {
    if (w.length >= 4 && !/\d/.test(w)) vocab.set(w, (vocab.get(w) ?? 0) + n);
  };
  for (const [words] of TOPIC_WORDS) tokensOf(words).forEach((w) => add(w, 50));
  for (const c of CATEGORY_LIST) tokensOf(canonicalText(c.name)).forEach((w) => add(w, 5));
  for (const c of CITY_SLUGS) add(c, 5);
  for (const d of docs) d.title.forEach((w) => add(w, 1));

  let changed = false;
  const out = tokensOf(canonical).map((token) => {
    if (token.length < 5 || /\d/.test(token) || NOISE.has(token) || cityToken(token) || vocab.has(token)) return token;
    const known = docs.some(
      (d) => wordMatch(d.title, token) || wordMatch(d.category, token) || wordMatch(d.description, token) || d.location.includes(token),
    );
    if (known) return token;
    const max = token.length >= 8 ? 2 : 1;
    let best: { w: string; d: number; n: number } | null = null;
    for (const [w, n] of vocab) {
      if (w[0] !== token[0]) continue;
      const d = editDistance(token, w, max);
      if (d <= max && (!best || d < best.d || (d === best.d && n > best.n))) best = { w, d, n };
    }
    if (!best) return token;
    changed = true;
    return best.w;
  });
  return changed ? out.join(" ") : null;
}

/** Düzeltilmiş kelimeyi kullanıcıya Türkçe yazımıyla göstermek için ilan başlıklarındaki asıl yazılış */
function displayWord(word: string, titles: string[]): string {
  const known = [...TAKAS_TOPICS.map((t) => t.name), ...CITY_LIST.map((c) => c.name), ...CATEGORY_LIST.map((c) => c.name), ...titles];
  for (const text of known) {
    const hit = text.split(/[\s,&/()+|]+/).find((w) => normalizeText(w).trim() === word);
    if (hit) return hit.toLocaleLowerCase("tr-TR");
  }
  return word;
}

export interface SearchResult<T> {
  items: T[];
  /** Yazım düzeltmesi yapıldıysa sonuçların ait olduğu arama ("telefn" → "telefon") */
  corrected: string | null;
  /** Aramada geçen ürün konusu (ör. "Elinde telefon var mı?" yönlendirmesi için) */
  topic: TakasTopic | null;
}

export function searchListings<T extends Searchable>(listings: T[], query: string): SearchResult<T> {
  const docs = listings.map(indexOf);
  const run = (canonical: string) => {
    const q = parseQuery(canonical);
    if (q.topics.length === 0 && q.tokens.length === 0) return { items: [] as T[], topic: null };
    const items = docs
      .map((d, i) => ({ d, i, s: scoreOf(d, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((x) => x.d.item);
    return { items, topic: q.topics[0]?.topic ?? null };
  };

  const canonical = canonicalText(query);
  const first = run(canonical);
  if (first.items.length > 0) return { ...first, corrected: null };
  const fixed = correct(canonical, docs);
  if (!fixed) return { ...first, corrected: null };
  const second = run(canonicalText(fixed));
  if (second.items.length === 0) return { ...first, corrected: null };
  const titles = listings.map((l) => l.title);
  return { ...second, corrected: tokensOf(` ${fixed} `).map((w) => displayWord(w, titles)).join(" ") };
}

/** Sonuç çıkmayan aramada: kelimelerden en az birine uyan ilanlar. */
export function nearResults<T extends Searchable>(listings: T[], query: string, limit = 12): T[] {
  const q = parseQuery(canonicalText(query));
  const parts = [
    ...q.topics.map((t) => ({ topics: [t], tokens: [] as string[] })),
    ...q.tokens.filter((t) => t.length >= 3 && !cityToken(t)).map((t) => ({ topics: [], tokens: [t] })),
  ];
  return listings
    .map((l, i) => {
      const d = indexOf(l);
      return { l, i, s: parts.reduce((sum, p) => sum + scoreOf(d, p), 0) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.l);
}

export interface Suggestion {
  label: string;
  hint: string;
  href: string;
}

/** Arama kutusu önerileri: ürün konuları, kategoriler ve iller. */
export function suggestPages(query: string): Suggestion[] {
  const q = canonicalText(query).trim();
  if (q.length < 2) return [];
  const starts = (name: string) => ` ${canonicalText(name).trim()}`.includes(` ${q}`);
  return [
    ...TAKAS_TOPICS.filter((t) => starts(t.name)).map((t) => ({ label: `${t.name} takas`, hint: "Ürün", href: `/takas/${t.slug}` })),
    ...CATEGORY_LIST.filter((c) => starts(c.name)).map((c) => ({ label: c.name, hint: "Kategori", href: `/kategori/${c.slug}` })),
    ...CITY_LIST.filter((c) => c.slug.startsWith(q)).map((c) => ({ label: `${c.name} ilanları`, hint: "Şehir", href: `/sehir/${c.slug}` })),
  ].slice(0, 4);
}
