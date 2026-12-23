import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../components/Header";
import Footer from "../Footer";
import { collectionPageGraph, jsonLd } from "@/lib/schema";
import {
  DEFAULT_SITE_ID,
  type BlogPost,
  buildBlogListPath,
  fetchAllBlogEntriesForSite,
  getPostAuthorName,
  resolveArticleDates,
} from "@/lib/blog";
import { REQUIRED_SEO_BLOG_POSTS } from "@/lib/seo-blog-content";
import { buildSeoMetadata } from "@/lib/seo";

export const revalidate = 60;

const POSTS_PER_PAGE = 9;
const PAGE_TITLE = "ABCD Health Blog: Adiposity-Based Chronic Disease Insights";
const PAGE_DESCRIPTION =
  "Evidence-based articles on adiposity-based chronic disease, ABCD staging, complications, and cardiometabolic outcomes.";

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

function parseRequestedPage(value?: string): { page: number; valid: boolean } {
  if (value === undefined) {
    return { page: 1, valid: true };
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return { page: 1, valid: false };
  }
  return { page: parsed, valid: true };
}

async function getMergedBlogPosts(): Promise<{
  success: boolean;
  posts: BlogPost[];
  message?: string;
}> {
  const result = await fetchAllBlogEntriesForSite(DEFAULT_SITE_ID, revalidate);
  const bySlug = new Map<string, BlogPost>();

  for (const post of result.posts) {
    if (post.slug && !bySlug.has(post.slug)) {
      bySlug.set(post.slug, post);
    }
  }

  for (const fallbackPost of REQUIRED_SEO_BLOG_POSTS) {
    if (fallbackPost.slug && !bySlug.has(fallbackPost.slug)) {
      bySlug.set(fallbackPost.slug, fallbackPost);
    }
  }

  const sortedPosts = Array.from(bySlug.values()).sort((a, b) => {
    const aDates = resolveArticleDates(a);
    const bDates = resolveArticleDates(b);
    const publishedDiff =
      (bDates.publishedDate?.getTime() ?? 0) - (aDates.publishedDate?.getTime() ?? 0);
    if (publishedDiff !== 0) return publishedDiff;
    return (bDates.modifiedDate?.getTime() ?? 0) - (aDates.modifiedDate?.getTime() ?? 0);
  });

  return {
    success: result.success || bySlug.size > 0,
    posts: sortedPosts,
    message: result.message,
  };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const query = await searchParams;
  const { page: currentPage, valid } = parseRequestedPage(query.page);

  if (!valid) {
    return {
      title: "Page Not Found | ABCD Health",
      robots: { index: false, follow: false },
    };
  }

  const { posts: allPosts } = await getMergedBlogPosts();
  const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));

  if (currentPage > totalPages && currentPage > 1) {
    return {
      title: "Page Not Found | ABCD Health",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = buildBlogListPath(DEFAULT_SITE_ID, currentPage);
  const title = currentPage > 1 ? `Blog - Page ${currentPage} | ABCD Health` : PAGE_TITLE;

  const metadata = buildSeoMetadata({
    title,
    description: PAGE_DESCRIPTION,
    canonicalPath,
    type: "website",
  });

  if (currentPage > 1) {
    return {
      ...metadata,
      robots: { index: false, follow: true },
    };
  }

  return metadata;
}

export default async function BlogPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const { page: currentPage, valid } = parseRequestedPage(query.page);

  if (!valid) {
    notFound();
  }

  const result = await getMergedBlogPosts();
  const totalPages = Math.max(1, Math.ceil(result.posts.length / POSTS_PER_PAGE));

  if (currentPage > totalPages && currentPage > 1) {
    notFound();
  }

  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const posts = result.posts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  const canonicalPath = buildBlogListPath(DEFAULT_SITE_ID, currentPage);
  const previousPageHref = currentPage > 1 ? buildBlogListPath(DEFAULT_SITE_ID, currentPage - 1) : null;
  const nextPageHref = currentPage < totalPages ? buildBlogListPath(DEFAULT_SITE_ID, currentPage + 1) : null;

  const blogListSchema = collectionPageGraph({
    path: canonicalPath,
    name: currentPage > 1 ? `ABCD Health Blog - Page ${currentPage}` : "ABCD Health Blog",
    description: PAGE_DESCRIPTION,
    breadcrumbs: [{ name: "Blog", path: "/blog" }],
    type: "Blog",
    items: posts.map((post) => ({
      name: post.title,
      description: post.excerpt || post.metaDescription,
      url: `/blog/${encodeURIComponent(post.slug)}`,
    })),
  });

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(blogListSchema) }}
      />
      <main className="min-h-screen bg-white font-sans text-slate-800">
        <section className="border-t-4 border-blue-700 bg-slate-900 px-6 py-16 text-white md:px-20 md:py-20">
          <div className="mx-auto max-w-350">
            <h1 className="text-4xl font-serif leading-tight md:text-5xl">ABCD Health Blog</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-300">
              {PAGE_DESCRIPTION}
            </p>
          </div>
        </section>

        <section className="bg-white px-6 py-12 md:px-20">
          <div className="mx-auto max-w-350">
            {!result.success && (
              <p className="mb-6 rounded-sm border border-rose-200 bg-rose-50 p-4 text-rose-700">
                {result.message || "Unable to load blog posts."}
              </p>
            )}

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post) => {
                const dates = resolveArticleDates(post);

                return (
                  <article
                    key={post._id || post.id || post.slug}
                    className="group flex h-full flex-col border border-slate-200 bg-white p-6 transition-colors hover:bg-slate-50"
                  >
                    {(dates.publishedIso || dates.modifiedIso) && (
                      <p className="text-xs uppercase tracking-wider text-slate-500">
                        {dates.isUpdated &&
                        dates.modifiedIso &&
                        dates.shortModifiedLabel &&
                        dates.publishedIso &&
                        dates.shortPublishedLabel ? (
                          <>
                            Updated <time dateTime={dates.modifiedIso}>{dates.shortModifiedLabel}</time>
                            {" · "}
                            Published <time dateTime={dates.publishedIso}>{dates.shortPublishedLabel}</time>
                          </>
                        ) : dates.publishedIso && dates.shortPublishedLabel ? (
                          <time dateTime={dates.publishedIso}>{dates.shortPublishedLabel}</time>
                        ) : dates.modifiedIso && dates.shortModifiedLabel ? (
                          <>
                            Updated <time dateTime={dates.modifiedIso}>{dates.shortModifiedLabel}</time>
                          </>
                        ) : null}
                      </p>
                    )}
                    <h2 className="mt-3 text-xl font-serif leading-tight text-slate-900">{post.title}</h2>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                      {post.excerpt || post.metaDescription || "Read the full article."}
                    </p>
                    <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                      <span className="text-xs uppercase tracking-wide text-slate-500">{getPostAuthorName(post)}</span>
                      <Link
                        href={`/blog/${encodeURIComponent(post.slug)}`}
                        className="text-sm font-semibold text-blue-700 transition-colors group-hover:text-blue-900"
                      >
                        Read article
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
                {previousPageHref ? (
                  <Link
                    href={previousPageHref}
                    rel="prev"
                    className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    Previous
                  </Link>
                ) : (
                  <span className="rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-400">
                    Previous
                  </span>
                )}

                <span className="text-sm text-slate-600">Page {currentPage} of {totalPages}</span>

                {nextPageHref ? (
                  <Link
                    href={nextPageHref}
                    rel="next"
                    className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    Next
                  </Link>
                ) : (
                  <span className="rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-400">
                    Next
                  </span>
                )}
              </nav>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
