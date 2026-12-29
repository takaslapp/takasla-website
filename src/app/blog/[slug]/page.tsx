import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import SiteHeader from "@/components/market/SiteHeader";
import Breadcrumbs from "@/components/market/Breadcrumbs";
import ListingCard from "@/components/market/ListingCard";
import { toSummary } from "@/lib/listings";
import { getTopicListings } from "@/lib/takas-data";
import Footer from "@/components/Footer";
import BlogCard from "@/components/blog/BlogCard";
import BlogShareBar from "@/components/blog/BlogShareBar";
import RichText from "@/components/blog/RichText";
import BlogToc, { type TocEntry } from "@/components/blog/BlogToc";
import ReadingProgress from "@/components/blog/ReadingProgress";
import CopyLinkButton from "@/components/blog/CopyLinkButton";
import AiSummaryLinks from "@/components/blog/AiSummaryLinks";
import { authorPath } from "@/data/authors";
import { absoluteUrl, formatDateTR } from "@/lib/site";
import { getAllPostsAsync, getPostBySlugAsync } from "@/data/blog-posts";
import { postTopic } from "@/lib/post-topic";

export const revalidate = 60;

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9ğüşıöç\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-");
}

export async function generateStaticParams() {
  const posts = await getAllPostsAsync();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlugAsync(slug);

  if (!post) {
    return {
      title: "Yazı Bulunamadı - Takasla",
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `https://takaslapp.com/blog/${post.slug}`;

  const seoTitle = post.seoTitle || post.title;
  const seoDescription = post.seoDescription || post.excerpt;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: post.tags,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      locale: "tr_TR",
      url: pageUrl,
      siteName: "Takasla",
      title: seoTitle,
      description: seoDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [absoluteUrl(authorPath(post.author))],
      tags: post.tags,
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 630,
          alt: post.coverAlt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [post.coverImage],
    },
  };
}

export default async function BlogPostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlugAsync(slug);
  if (!post) notFound();

  const topic = postTopic(post);
  const [allPosts, topicListings] = await Promise.all([
    getAllPostsAsync(),
    topic ? getTopicListings(topic) : Promise.resolve(null),
  ]);
  const otherPosts = allPosts.filter((p) => p.slug !== post.slug);
  // Önce aynı kategorideki yazılar, sonra en yeniler
  const relatedPosts = [
    ...otherPosts.filter((p) => p.category === post.category),
    ...otherPosts.filter((p) => p.category !== post.category),
  ].slice(0, 3);
  const canonicalUrl = absoluteUrl(`/blog/${post.slug}`);
  const dateIso = post.updatedAt && post.updatedAt !== post.publishedAt ? post.updatedAt : post.publishedAt;
  const dateText = formatDateTR(dateIso);
  const authorUrl = authorPath(post.author);

  // Yazının sonunda yalnızca konuyla ilgili ilanlar (en fazla 3). Uygun ilan yoksa bölüm gösterilmez.
  const relatedListings = topicListings
    ? [...topicListings.own, ...topicListings.wanting].slice(0, 3).map(toSummary)
    : [];
  const ownCount = topicListings?.own.length ?? 0;

  // Tek ilan çağrısı: okur önce yazıya girsin, çağrı ilk tablodan (çoğunlukla model
  // karşılaştırması) sonra; tablo yoksa üçüncü ara başlıktan önce gelsin.
  const firstTable = post.sections.findIndex((s) => s.type === "table" && s.table?.rows?.length);
  const h2Indexes = post.sections.flatMap((s, i) => (s.type === "heading" && s.level !== 3 ? [i] : []));
  const ctaAfter =
    firstTable >= 0 ? firstTable : h2Indexes.length >= 3 ? h2Indexes[2] - 1 : post.sections.length - 1;

  const toc: TocEntry[] = post.sections
    .filter((s) => s.type === "heading" && s.text && s.level !== 3)
    .map((s) => ({ id: slugifyHeading(s.text!), text: s.text!.replace(/^\d+\.\s*/, "") }));

  const imageUrl = post.coverImage.startsWith("http") ? post.coverImage : absoluteUrl(post.coverImage);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: imageUrl,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      "@type": "Person",
      name: post.author.name,
      jobTitle: post.author.role,
      url: absoluteUrl(authorUrl),
      ...(post.author.avatar ? { image: absoluteUrl(post.author.avatar) } : {}),
      worksFor: { "@id": absoluteUrl("/#organization") },
    },
    publisher: {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: "Takasla",
      url: absoluteUrl("/"),
      logo: { "@type": "ImageObject", url: absoluteUrl("/images/takasla-icon.jpg") },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    articleSection: post.category,
    keywords: post.tags.join(", "),
    inLanguage: "tr-TR",
  };

  const cta = (
    <aside key="ilan-cagrisi" className="article-cta">
      <div>
        <p className="article-cta-title">{topic ? `${topic.name} takas ilanları` : "Takasa açık ilanlar"}</p>
        <p className="article-cta-text">
          {topic
            ? ownCount > 0
              ? `Şu an ${ownCount} ${topic.name} ilanı yayında. Sahiplerinin karşılığında ne istediğine bak.`
              : `Karşılığında ${topic.name} isteyen ilanlara ve yeni ilanlara göz at.`
            : "Kullanmadığın eşyayı ihtiyacın olan bir ürünle takas et."}
        </p>
      </div>
      <Link href={topic ? `/takas/${topic.slug}` : "/ilanlar"} className="article-cta-button">
        {topic ? `${topic.name} takas ilanlarını gör` : "İlanlara göz at"}
      </Link>
    </aside>
  );

  const renderSection = (section: (typeof post.sections)[number], idx: number) => {
    if (section.type === "paragraph")
      return (
        <p key={idx}>
          <RichText spans={section.spans} fallback={section.content} />
        </p>
      );

    if (section.type === "heading") {
      const id = section.text ? slugifyHeading(section.text) : undefined;
      return section.level === 3 ? (
        <h3 key={idx} id={id}>
          {section.text}
        </h3>
      ) : (
        <h2 key={idx} id={id}>
          {section.text}
        </h2>
      );
    }

    if (section.type === "list" && section.items) {
      const List = section.ordered ? "ol" : "ul";
      return (
        <List key={idx}>
          {section.items.map((item, i) => (
            <li key={i}>
              <RichText spans={section.richItems?.[i]} fallback={item} />
            </li>
          ))}
        </List>
      );
    }

    if (section.type === "callout") {
      return (
        <aside key={idx} className="article-note">
          {section.title && <p className="article-note-title">{section.title}</p>}
          <p>{section.text}</p>
        </aside>
      );
    }

    if (section.type === "quote") {
      return (
        <blockquote key={idx}>
          <p>
            <RichText spans={section.spans} fallback={section.text} />
          </p>
          {section.author && <cite>{section.author}</cite>}
        </blockquote>
      );
    }

    if (section.type === "image" && section.image) {
      const img = section.image;
      return (
        <figure key={idx} className="article-figure">
          {img.width && img.height ? (
            <Image
              src={img.src}
              alt={img.alt}
              width={img.width}
              height={img.height}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full rounded-xl"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-xl" />
          )}
          {img.caption && <figcaption>{img.caption}</figcaption>}
        </figure>
      );
    }

    if (section.type === "table" && section.table?.rows?.length) {
      const [headerRow, ...bodyRows] = section.table.rows;
      return (
        <div key={idx}>
          {/* Masaüstünde tablo */}
          <div className="article-table hidden sm:block">
            <table>
              {headerRow && (
                <thead>
                  <tr>
                    {headerRow.cells.map((c, i) => (
                      <th key={i} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {bodyRows.map((row, r) => (
                  <tr key={r}>
                    {row.cells.map((c, i) => (
                      <td key={i}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Telefonda her satır bir kart */}
          <ul className="article-table-cards sm:hidden">
            {bodyRows.map((row, r) => (
              <li key={r}>
                <p className="article-table-card-title">{row.cells[0]}</p>
                <dl>
                  {row.cells.slice(1).map((c, i) => (
                    <div key={i}>
                      <dt>{headerRow?.cells[i + 1]}</dt>
                      <dd>{c}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <ReadingProgress targetId="yazi-govdesi" />
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-4">
        <Breadcrumbs
          items={[
            { name: "Blog", href: "/blog" },
            { name: post.title, href: `/blog/${post.slug}` },
          ]}
        />

        {/* Başlık, kapak ve metin aynı sol çizgiden başlar; içindekiler sağda, kapaktan sonra. */}
        <article className="mt-6 lg:grid lg:grid-cols-[minmax(0,720px)_220px] lg:gap-x-14">
          <header className="lg:col-start-1">
            <p className="text-sm text-muted">
              <Link href="/blog" className="font-medium text-link hover:underline">
                Takasla Rehberleri
              </Link>
              <span aria-hidden="true"> · </span>
              {post.category}
            </p>
            <h1 className="mt-3 text-[28px] font-semibold leading-[1.2] sm:text-[36px]">{post.title}</h1>
            <p className="mt-3 text-lg leading-relaxed text-muted">{post.excerpt}</p>

            {/* Bağlantı ikonu satırın sağında sabit; dar ekranda yalnızca tarih/süre alt satıra iner. */}
            <div className="mt-5 flex items-center justify-between gap-3 text-sm text-muted">
              <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
                <Link href={authorUrl} className="group flex items-center gap-2" rel="author">
                  <Image
                    src={post.author.avatar || "/images/takasla-icon.jpg"}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-full border border-line object-cover"
                  />
                  <span className="font-medium text-ink group-hover:underline">{post.author.name}</span>
                </Link>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="whitespace-nowrap pl-9 sm:pl-0">
                  <time dateTime={dateIso}>{dateText}</time>
                  <span aria-hidden="true"> · </span>
                  {post.readTime}
                </span>
              </div>
              <CopyLinkButton url={canonicalUrl} iconOnly />
            </div>
          </header>

          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-lg bg-surface lg:col-start-1">
            <Image
              src={post.coverImage}
              alt={post.coverAlt || post.title}
              fill
              priority
              sizes="(min-width: 1024px) 720px, 100vw"
              className="object-cover"
            />
          </div>

          {toc.length > 1 && (
            <aside className="hidden lg:col-start-2 lg:row-start-3 lg:block">
              <div className="sticky top-24 mt-10 max-h-[calc(100vh-7rem)] overflow-y-auto pb-4">
                <BlogToc items={toc} />
              </div>
            </aside>
          )}

          <div className="min-w-0 lg:col-start-1 lg:row-start-3" id="yazi-govdesi">
            {toc.length > 1 && (
              <details className="mt-6 rounded-xl border border-line lg:hidden">
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium">Bu rehberde neler var?</summary>
                <ol className="space-y-2 border-t border-line px-4 py-3 text-sm">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-muted hover:text-ink hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            <div className="article mt-8 lg:mt-10">
              {post.sections.flatMap((s, i) => {
                const node = renderSection(s, i);
                return i === ctaAfter ? [node, cta] : [node];
              })}
            </div>

            <BlogShareBar title={post.title} url={canonicalUrl} />

            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-muted hover:text-ink">Bu yazıyı bir yapay zekâ asistanıyla özetle</summary>
              <div className="mt-3">
                <AiSummaryLinks url={canonicalUrl} title={post.title} />
              </div>
            </details>

            <section aria-label="Yazar hakkında" className="mt-10 flex gap-4 rounded-2xl bg-surface p-5">
              <Image
                src={post.author.avatar || "/images/takasla-icon.jpg"}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border border-line object-cover"
              />
              <div className="min-w-0 text-sm">
                <p className="text-muted">Yazar</p>
                <Link href={authorUrl} className="text-base font-semibold hover:underline" rel="author">
                  {post.author.name}
                </Link>
                <p className="text-muted">{post.author.role}</p>
                <p className="mt-2 leading-relaxed">{post.author.bio}</p>
                <Link href={authorUrl} className="mt-2 inline-block font-medium text-link underline">
                  Tüm yazıları
                </Link>
              </div>
            </section>
          </div>
        </article>

        {topic && relatedListings.length > 0 && (
          <section className="mt-16 border-t border-line pt-10" aria-labelledby="ilgili-ilanlar">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="ilgili-ilanlar" className="text-xl font-semibold">
                {topic.name} ile ilgili takas ilanları
              </h2>
              <Link href={`/takas/${topic.slug}`} className="shrink-0 text-sm text-link underline">
                Tümünü gör
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:max-w-[720px]">
              {relatedListings.map((l) => (
                <li key={l.listingNo} className="flex">
                  <ListingCard listing={l} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mt-16 border-t border-line pt-10" aria-labelledby="ilgili">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="ilgili" className="text-xl font-semibold">
                İlgili rehberler
              </h2>
              <Link href="/blog" className="text-sm text-link underline">
                Tüm rehberler
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((r) => (
                <BlogCard key={r.slug} post={r} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
