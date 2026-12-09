import type { BlogPost } from "@/data/blog-posts";
import { normalizeText } from "./takas-topics";

/**
 * Blog listesindeki konu filtreleri. Veritabanındaki kategori ("Rehber", "İpuçları") yazının
 * türünü söyler; okur ise konuya göre arar. Konular yazının başlığı, adresi ve etiketlerinden
 * çıkarılır, veritabanında değişiklik gerekmez. Bir yazı birden fazla konuda yer alabilir.
 */
export interface BlogTopic {
  slug: string;
  name: string;
  /** Normalleştirilmiş metinde kelime başında aranır */
  terms: string[];
}

export const BLOG_TOPICS: BlogTopic[] = [
  {
    slug: "ilk-takasim",
    name: "İlk takasım",
    terms: ["takas nedir", "esya takasi", "takas etmek mi", "takas edilebilecek", "kullanilmayan", "degeri nasil"],
  },
  { slug: "telefon", name: "Telefon", terms: ["telefon", "iphone", "imei", "samsung"] },
  { slug: "oyun-konsol", name: "Oyun ve konsol", terms: ["ps4", "ps5", "playstation", "konsol", "xbox", "nintendo"] },
  { slug: "guvenli-takas", name: "Güvenli takas", terms: ["guvenli", "dikkat", "dolandirici", "kapora", "guven"] },
  { slug: "tasarruf", name: "Tasarruf", terms: ["tasarruf", "ucretsiz", "harcama", "gardirop"] },
];

export function postTopics(post: BlogPost): BlogTopic[] {
  const text = normalizeText([post.title, post.slug.replace(/-/g, " "), ...post.tags].join(" "));
  return BLOG_TOPICS.filter((t) => t.terms.some((term) => text.includes(` ${term}`)));
}
