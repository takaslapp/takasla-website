import type { BlogPost } from "@/data/blog-posts";
import { TAKAS_TOPICS, matchesTopic, topicBySlug, type TakasTopic } from "./takas-topics";

/**
 * Blog yazısının yönlendirdiği ürün sayfası: önce metindeki ilk /takas/<konu> bağlantısı,
 * yoksa başlıkla eşleşen konu.
 */
export function postTopic(post: BlogPost): TakasTopic | undefined {
  for (const sec of post.sections) {
    const spans = [...(sec.spans ?? []), ...(sec.richItems ?? []).flat()];
    for (const sp of spans) {
      const m = sp?.href && /(?:^|takaslapp\.com)\/takas\/([a-z0-9-]+)/.exec(sp.href);
      const t = m ? topicBySlug(m[1]) : undefined;
      if (t) return t;
    }
  }
  return TAKAS_TOPICS.find((t) => matchesTopic(post.title, t));
}

/**
 * Ürün sayfasından geri bağlantı verilecek rehberler (en yeni önce). Yazı listesi gövdeyi
 * içermediği için başlık, etiketler ve özet üzerinden eşleşir; başlıkta geçenler önce gelir.
 */
export function postsForTopic(posts: BlogPost[], topic: TakasTopic, limit = 3): BlogPost[] {
  const inTitle = posts.filter((p) => matchesTopic(p.title, topic));
  const inMeta = posts.filter(
    (p) => !inTitle.includes(p) && (p.tags.some((tag) => matchesTopic(tag, topic)) || matchesTopic(p.excerpt, topic))
  );
  return [...inTitle, ...inMeta].slice(0, limit);
}
