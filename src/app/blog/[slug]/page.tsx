import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../Footer";
import BlogLeadPopup from "../../components/BlogLeadPopup";
import {
  DEFAULT_SITE_ID,
  fetchAllBlogSlugsForSite,
  fetchBlogPostBySlug,
  getPostAuthorName,
  getPostImage,
  processPostContent,
  resolveArticleDates,
} from "@/lib/blog";
import { getRequiredSeoBlogPost, getRequiredSeoBlogSlugs } from "@/lib/seo-blog-content";
import { blogPostingGraph, jsonLd } from "@/lib/schema";
import { buildSeoMetadata } from "@/lib/seo";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
};

function normalizeKeywords(keywords?: string[]): string[] {
  if (!keywords?.length) return [];
  return keywords.map((item) => item.trim()).filter(Boolean);
}

export async function generateStaticParams() {
  const dynamicSlugs = await fetchAllBlogSlugsForSite(DEFAULT_SITE_ID, revalidate);
  const staticSlugs = getRequiredSeoBlogSlugs();
  const merged = Array.from(new Set([...dynamicSlugs, ...staticSlugs]));
  return merged.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = (await fetchBlogPostBySlug(DEFAULT_SITE_ID, slug, revalidate)) || getRequiredSeoBlogPost(slug);

  if (!post || !post.content) {
    return {
      title: "Post Not Found | ABCD Health",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt || "Clinical article";
  const image = getPostImage(post);
  const canonicalPath = `/blog/${encodeURIComponent(post.slug)}`;
  const { publishedIso, modifiedIso } = resolveArticleDates(post);
  const keywords = normalizeKeywords(post.keywords);

  return buildSeoMetadata({
    title,
    description,
    canonicalPath,
    type: "article",
    image,
    imageAlt: post.title,
    publishedTime: publishedIso ?? undefined,
    modifiedTime: modifiedIso ?? undefined,
    keywords,
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = (await fetchBlogPostBySlug(DEFAULT_SITE_ID, slug, revalidate)) || getRequiredSeoBlogPost(slug);

  if (!post || !post.content) {
    notFound();
  }

  const processed = processPostContent(post.content);
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt || "Clinical article";
  const authorName = getPostAuthorName(post);
  const isDrKalla = authorName === "Dr. Ashish Kalla";
  const image = getPostImage(post);
  const canonicalPath = `/blog/${encodeURIComponent(post.slug)}`;

  const dates = resolveArticleDates(post);

  const explicitFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : [];
  const schemaFaqs = explicitFaqs.length > 0 ? explicitFaqs : processed.faqs;

  const schema = blogPostingGraph({
    path: canonicalPath,
    post,
    title,
    description,
    authorName,
    image,
    breadcrumbs: [
      { name: "Blog", path: "/blog" },
      { name: post.title, path: canonicalPath },
    ],
    faqs: schemaFaqs,
  });

  return (
    <>
      <Header />
      <main
        className="min-h-screen w-full max-w-full overflow-x-clip bg-white font-sans text-slate-800"
        style={{ maxWidth: "100%", overflowX: "clip" }}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />

        <section className="border-t-4 border-blue-700 bg-slate-900 px-6 py-14 text-white md:px-20 md:py-16">
          <div className="mx-auto max-w-240">
            <Link href="/blog" className="text-xs uppercase tracking-wider text-slate-300 transition-colors hover:text-white">
              Back to blog
            </Link>
            <h1 className="mt-4 text-3xl font-serif leading-tight md:text-5xl">{post.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
              {isDrKalla ? (
                <Link
                  href="/dr-ashish-kalla"
                  className="underline decoration-slate-400 underline-offset-2 transition-colors hover:text-white"
                >
                  Dr. Ashish Kalla, MBBS, DNB (General Medicine), FCCM · MCI Reg. 08/33770 (Active)
                </Link>
              ) : (
                <span>{authorName}</span>
              )}
              {dates.isUpdated &&
              dates.modifiedIso &&
              dates.modifiedLabel &&
              dates.publishedIso &&
              dates.publishedLabel ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span>
                    Updated on <time dateTime={dates.modifiedIso}>{dates.modifiedLabel}</time>
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>
                    Originally published on <time dateTime={dates.publishedIso}>{dates.publishedLabel}</time>
                  </span>
                </>
              ) : dates.publishedIso && dates.publishedLabel ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span>
                    Published on <time dateTime={dates.publishedIso}>{dates.publishedLabel}</time>
                  </span>
                </>
              ) : dates.modifiedIso && dates.modifiedLabel ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span>
                    Updated on <time dateTime={dates.modifiedIso}>{dates.modifiedLabel}</time>
                  </span>
                </>
              ) : null}
              <span aria-hidden="true">•</span>
              <span>{processed.readingTimeMinutes} min read</span>
            </div>
          </div>
        </section>

        <article className="w-full max-w-full overflow-x-clip px-4 py-10 sm:px-6 md:px-20 md:py-12">
          <div className="mx-auto grid w-full min-w-0 max-w-350 gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0 max-w-full">
              <div className="mb-8 w-full max-w-full overflow-hidden rounded-sm border border-slate-200">
                <img
                  src={image}
                  alt={post.title}
                  className="block h-auto w-full max-w-full object-contain"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>

              {post.excerpt && <p className="text-lg leading-relaxed text-slate-700">{post.excerpt}</p>}

              <div
                className="blog-content prose prose-slate mt-8 w-full min-w-0 max-w-none overflow-hidden break-words [&_a]:break-words [&_li]:max-w-full [&_ol]:max-w-full [&_ul]:max-w-full prose-a:text-blue-700 prose-a:no-underline hover:prose-a:underline"
                style={{ overflowWrap: "anywhere", wordBreak: "break-word" }}
                dangerouslySetInnerHTML={{ __html: processed.html }}
              />

              {explicitFaqs.length > 0 && (
                <section className="mt-10 border border-slate-200 bg-slate-50 p-5">
                  <h2 className="text-xl font-serif text-slate-900">Frequently Asked Questions</h2>
                  <div className="mt-4 space-y-4">
                    {explicitFaqs.map((faq) => (
                      <div key={faq.question}>
                        <h3 className="text-base font-semibold text-slate-900">{faq.question}</h3>
                        <p className="mt-1 text-sm text-slate-700">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {processed.toc.length > 0 && (
              <aside className="h-fit border border-slate-200 bg-slate-50 p-5 lg:sticky lg:top-24">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Table of Contents</h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {processed.toc.map((item) => (
                    <li key={item.id} className={item.level === 3 ? "ml-4" : ""}>
                      <a href={`#${item.id}`} className="text-blue-700 hover:underline">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </article>
      </main>
      <BlogLeadPopup brand="ABCD Health" postTitle={post.title} whatsappNumber="918130906807" />
      <Footer />
    </>
  );
}
