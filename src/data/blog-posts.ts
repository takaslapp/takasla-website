import "server-only";
import { cache } from "react";
import { authorBySlug, DEFAULT_AUTHOR, type Author } from "./authors";
import { BLOG_REDIRECTS } from "./blog-redirects";
import { SUPABASE_URL, supabaseHeaders } from "@/lib/supabase-rest";

/**
 * Blog yazıları Supabase'deki blog_posts tablosundan okunur; admin panelden (admin.takaslapp.com/blog) yazılır.
 * İçerik editörün belge biçiminde (TipTap/ProseMirror JSON) saklanır ve burada sayfa bölümlerine çevrilir.
 */

/** Satır içi metin parçası: kalın, italik ve bağlantı bilgisini korur. */
export interface InlineSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  href?: string;
}

export interface BlogSection {
  type: "paragraph" | "heading" | "callout" | "quote" | "list" | "table" | "image";
  /** Paragraf, başlık ve alıntılarda biçimli metin */
  spans?: InlineSpan[];
  /** Listelerde her madde için biçimli metin */
  richItems?: InlineSpan[][];
  ordered?: boolean;
  level?: 2 | 3;
  text?: string;
  content?: string;
  title?: string;
  author?: string;
  items?: string[];
  variant?: "tip" | "info";
  table?: {
    rows: {
      cells: string[];
    }[];
  };
  image?: {
    src: string;
    alt: string;
    caption?: string;
    width?: number;
    height?: number;
  };
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverAlt?: string;
  category: string;
  author: Author;

  publishedAt: string; // ISO "YYYY-MM-DD" veya tam tarih-saat
  updatedAt?: string;
  readTime: string;
  tags: string[];
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  sections: BlogSection[];
}

const FALLBACK_COVER = "/images/blog/esya-takasi-rehberi.webp";

/* ------------------------------------------------------------------ */
/* Editör belgesi → sayfa bölümleri                                     */
/* ------------------------------------------------------------------ */

interface DocNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: DocNode[];
}

function plainText(n: DocNode | undefined): string {
  if (!n) return "";
  if (n.type === "text") return n.text ?? "";
  if (n.type === "hardBreak") return "\n";
  return (n.content ?? []).map(plainText).join(n.type === "paragraph" || n.type === "heading" ? "" : " ").trim();
}

function toSpans(n: DocNode | undefined): InlineSpan[] {
  const out: InlineSpan[] = [];
  for (const c of n?.content ?? []) {
    if (c.type === "hardBreak") {
      out.push({ text: " " });
      continue;
    }
    if (c.type !== "text" || !c.text) continue;
    const span: InlineSpan = { text: c.text };
    for (const m of c.marks ?? []) {
      if (m.type === "bold") span.bold = true;
      else if (m.type === "italic") span.italic = true;
      else if (m.type === "code") span.code = true;
      else if (m.type === "link" && typeof m.attrs?.href === "string") span.href = m.attrs.href.trim();
    }
    out.push(span);
  }
  return out;
}

/** Bir blok içindeki paragrafların biçimli metnini tek satırda birleştirir. */
function blockSpans(n: DocNode): InlineSpan[] {
  const paras = (n.content ?? []).filter((c) => c.type === "paragraph" || c.type === "heading");
  return paras.flatMap((p, i) => (i > 0 ? [{ text: " " }, ...toSpans(p)] : toSpans(p)));
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v ? Number(v) || undefined : undefined);

export function docToSections(doc: unknown): BlogSection[] {
  const root = doc as DocNode | null;
  const sections: BlogSection[] = [];
  for (const n of root?.content ?? []) {
    switch (n.type) {
      case "paragraph": {
        const text = plainText(n);
        if (!text.trim()) break;
        sections.push({ type: "paragraph", content: text, spans: toSpans(n) });
        break;
      }
      case "heading": {
        const text = plainText(n);
        if (!text.trim()) break;
        sections.push({ type: "heading", level: n.attrs?.level === 3 ? 3 : 2, text });
        break;
      }
      case "bulletList":
      case "orderedList": {
        const items = (n.content ?? []).filter((li) => li.type === "listItem");
        if (!items.length) break;
        sections.push({
          type: "list",
          ordered: n.type === "orderedList",
          items: items.map((li) => plainText(li)),
          richItems: items.map((li) => blockSpans(li)),
        });
        break;
      }
      case "blockquote": {
        const text = plainText(n);
        if (text) sections.push({ type: "quote", text, spans: blockSpans(n) });
        break;
      }
      case "callout": {
        const text = (n.content ?? []).map(plainText).filter(Boolean).join("\n");
        if (text) sections.push({ type: "callout", variant: "tip", title: String(n.attrs?.title || "Önemli İpucu"), text });
        break;
      }
      case "table": {
        const rows = (n.content ?? [])
          .filter((r) => r.type === "tableRow")
          .map((r) => ({ cells: (r.content ?? []).map((c) => plainText(c)) }))
          .filter((r) => r.cells.some(Boolean));
        if (rows.length) sections.push({ type: "table", table: { rows } });
        break;
      }
      case "image": {
        const src = typeof n.attrs?.src === "string" ? n.attrs.src : "";
        if (!/^(https:\/\/|\/)/.test(src)) break;
        sections.push({
          type: "image",
          image: {
            src,
            alt: String(n.attrs?.alt ?? ""),
            caption: typeof n.attrs?.title === "string" && n.attrs.title.trim() ? n.attrs.title.trim() : undefined,
            width: num(n.attrs?.width),
            height: num(n.attrs?.height),
          },
        });
        break;
      }
    }
  }
  return sections;
}

/* ------------------------------------------------------------------ */
/* Supabase                                                             */
/* ------------------------------------------------------------------ */

interface BlogRow {
  slug: string;
  title: string;
  excerpt: string;
  cover_url: string | null;
  cover_alt: string | null;
  category: string;
  tags: string[] | null;
  content?: unknown;
  featured: boolean;
  published_at: string;
  updated_at: string;
  seo_title: string | null;
  seo_description: string | null;
  reading_minutes: number | null;
  author_slug: string | null;
}

const LIST_COLS =
  "slug,title,excerpt,cover_url,cover_alt,category,tags,featured,published_at,updated_at,seo_title,seo_description,reading_minutes,author_slug";

async function query(params: string): Promise<BlogRow[] | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?${params}`, {
      headers: supabaseHeaders(),
      next: { revalidate: 60, tags: ["blog"] },
    });
    if (!res.ok) {
      console.error(`[blog] HTTP ${res.status}`);
      return null;
    }
    return (await res.json()) as BlogRow[];
  } catch (e) {
    console.error("[blog] fetch failed", e);
    return null;
  }
}

function toPost(r: BlogRow): BlogPost {
  const day = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : undefined);
  const tags = (r.tags ?? []).filter(Boolean);
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    coverImage: r.cover_url || FALLBACK_COVER,
    coverAlt: r.cover_alt || undefined,
    category: r.category || "Rehber",
    author: (r.author_slug && authorBySlug(r.author_slug)) || DEFAULT_AUTHOR,
    publishedAt: day(r.published_at) ?? new Date().toISOString().slice(0, 10),
    updatedAt: day(r.updated_at),
    readTime: `${r.reading_minutes || 4} dk okuma`,
    tags: tags.length ? tags : [r.category || "Rehber"],
    featured: r.featured,
    seoTitle: r.seo_title || undefined,
    seoDescription: r.seo_description || undefined,
    sections: r.content ? docToSections(r.content) : [],
  };
}

/** Yayındaki yazılar (yeniden eskiye). RLS taslakları ve ileri tarihli yazıları zaten gizler. */
export const getAllPostsAsync = cache(async (): Promise<BlogPost[]> => {
  const rows = await query(`select=${LIST_COLS}&order=published_at.desc`);
  return (rows ?? []).map(toPost).filter((p) => !BLOG_REDIRECTS[p.slug]);
});

export const getPostBySlugAsync = cache(async (slug: string): Promise<BlogPost | undefined> => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return undefined;
  const rows = await query(`select=${LIST_COLS},content&slug=eq.${slug}&limit=1`);
  const row = rows?.[0];
  if (!row) return undefined;
  const post = toPost(row);
  if (post.sections.length === 0) post.sections = [{ type: "paragraph", content: post.excerpt }];
  return post;
});
