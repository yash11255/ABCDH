import type { MetadataRoute } from "next";
import {
  DEFAULT_SITE_ID,
  type BlogPost,
  fetchAllBlogEntriesForSite,
} from "@/lib/blog";
import { REQUIRED_SEO_BLOG_POSTS } from "@/lib/seo-blog-content";
import { getSeoTopicSlugs } from "@/lib/seo-content";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

function resolveValidDate(post: BlogPost): Date | undefined {
  const candidate = post.updatedAt || post.publishedAt || post.createdAt;
  if (!candidate) return undefined;
  const parsed = new Date(candidate);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  const staticRoutes = [
    "/about",
    "/stages",
    "/complications",
    "/resources",
    "/faq",
    "/contact",
    "/dr-ashish-kalla",
    "/knowledge-base",
    ...getSeoTopicSlugs().map((slug) => `/${slug}`),
  ];

  const lowPriorityRoutes = ["/privacy-policy", "/terms-and-conditions"];

  for (const route of staticRoutes) {
    entries.push({
      url: `${SITE_URL}${route}`,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  for (const route of lowPriorityRoutes) {
    entries.push({
      url: `${SITE_URL}${route}`,
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  const bySlug = new Map<string, BlogPost>();

  try {
    const { posts } = await fetchAllBlogEntriesForSite(DEFAULT_SITE_ID, revalidate);
    for (const post of posts) {
      if (post.slug && !bySlug.has(post.slug)) {
        bySlug.set(post.slug, post);
      }
    }
  } catch {
    // Fallback to required local SEO blog posts when upstream CMS is unreachable
  }

  for (const localPost of REQUIRED_SEO_BLOG_POSTS) {
    if (localPost.slug && !bySlug.has(localPost.slug)) {
      bySlug.set(localPost.slug, localPost);
    }
  }

  for (const post of bySlug.values()) {
    const lastModified = resolveValidDate(post);
    entries.push({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
