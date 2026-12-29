export interface Author {
  slug: string;
  name: string;
  role: string;
  avatar?: string;
  bio: string;
  /** Kişinin adıyla yayımlanmış ödüller; Person şemasında award olarak kullanılır. */
  awards?: string[];
  /** Kişinin diğer profilleri (LinkedIn vb.); Person şemasında sameAs olarak kullanılır. */
  sameAs?: string[];
}

export const AUTHORS: Author[] = [
  {
    slug: "recep-aydogan",
    name: "Recep Aydoğan",
    role: "Takasla Kurucu Ortağı",
    avatar: "/images/yazarlar/recep-aydogan.jpg",
    bio: "Takasla'nın kurucu ortağı; web sitesinin ve mobil uygulamasının geliştiricisi. Farklı yıllarda, yer aldığı farklı projelerle TRT Geleceğin İletişimcileri Yarışması'nda ve Aydın Doğan Genç İletişimciler Yarışması'nda ödüller aldı. Blogda eşya takası, ikinci el ürünlerin değeri ve güvenli takas üzerine rehberler yazıyor.",
    awards: [
      "TRT Geleceğin İletişimcileri Yarışması, Dijital İçerik Yönetimi birinciliği",
      "TRT Geleceğin İletişimcileri Yarışması, Dijital İçerik Yönetimi üçüncülüğü",
    ],
    sameAs: ["https://www.linkedin.com/in/recepaydogan/", "https://www.instagram.com/recepaydogaann"],
  },
];

export const DEFAULT_AUTHOR = AUTHORS[0];

export function authorBySlug(slug: string): Author | undefined {
  return AUTHORS.find((a) => a.slug === slug);
}

export function authorPath(a: Pick<Author, "slug">): string {
  return `/blog/yazar/${a.slug}`;
}
