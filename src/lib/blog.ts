import sanitizeHtml from "sanitize-html";
import { DEFAULT_IMAGE, SITE_URL } from "@/lib/seo";

export const BLOG_REVALIDATE_SECONDS = 60;

const BACKEND_BASE_URL = (
  "https://seo-blog-backend.avengersxdeadpool.workers.dev"
).replace(/\/$/, "");

const DEFAULT_SITE_URL = SITE_URL;

const defaultSiteIdFromUrl = () => {
  try {
    return new URL(DEFAULT_SITE_URL).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "abcd.health";
  }
};

export const DEFAULT_SITE_ID = process.env.DEFAULT_SITE_ID || defaultSiteIdFromUrl();

export const INTERNAL_LINK_REDIRECTS: Record<string, string> = {
  "/appointment": "/contact",
  "/blog/insulin-resistance-symptoms-signs-you-should-not-ignore": "/blog/insulin-resistance-symptoms",
  "/blog/glp-1-treatment-for-adiposity-based-chronic-disease-abcd": "/blog/glp1-adiposity-based-chronic-disease-treatment",
  "/blog/bmi-vs-waist-to-height-ratio-which-is-more-accurate-for-health-risk": "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
  "/blog/insulin-resistance-treatment-how-to-reverse-it-naturally-and-medically": "/blog/insulin-resistance-treatment",
  "/blog/bmi-vs-waist-to-height-ratio": "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
  "/blog/aace-obesity-guidelines-explained-what-changed-and-why-it-matters": "/blog/aace-obesity-guidelines-explained",
  "/blog/aace-vs-abcd-whats-the-difference-in-obesity-diagnosis-and-treatment": "/blog/aace-vs-abcd",
  "/blog/body-composition-testing-dexa-vs-bia-vs-waist-circumference": "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
  "/blog/obesity-diagnosis-beyond-bmi-why-waist-circumference-and-blood-tests-matter": "/blog/obesity-diagnosis-beyond-bmi",
  "/blog/why-rapid-weight-loss-can-cause-muscle-loss-and-worsen-metabolic-health": "/blog/rapid-weight-loss-muscle-loss-metabolic-health",
};

const EDITORIAL_AUTHOR_ALIASES = new Set([
  "admin",
  "editorial team",
  "abcd health",
  "abcd editorial",
  "abcd health editorial team",
]);

type AuthorValue =
  | string
  | {
      name?: string;
    };

export type BlogFaq = {
  question: string;
  answer: string;
};

export type BlogPost = {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  author?: AuthorValue;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  featuredImage?: string;
  image?: string;
  imageUrl?: string;
  faqs?: BlogFaq[];
};

export type BlogListResponse = {
  success: boolean;
  data: BlogPost[];
  totalPages?: number;
  message?: string;
};

export type BlogPostResponse = {
  success: boolean;
  data: BlogPost | null;
  message?: string;
};

export type TocItem = {
  id: string;
  level: 2 | 3;
  text: string;
};

export type ProcessedContent = {
  html: string;
  toc: TocItem[];
  readingTimeMinutes: number;
  wordCount: number;
  faqs: BlogFaq[];
};

export function getConfiguredSiteIds(): string[] {
  const configured = process.env.SITE_IDS || process.env.NEXT_PUBLIC_SITE_IDS;
  if (!configured) {
    return [DEFAULT_SITE_ID];
  }

  const unique = new Set(
    configured
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );

  if (unique.size === 0) {
    unique.add(DEFAULT_SITE_ID);
  }

  return Array.from(unique);
}

export function siteIdFromHost(host?: string | null): string {
  if (!host) return DEFAULT_SITE_ID;
  return host.split(":")[0].replace(/^www\./, "").toLowerCase();
}

export function resolveSiteId(siteId?: string, host?: string | null): string {
  if (siteId && siteId.trim()) {
    return siteId.trim().replace(/^www\./i, "").toLowerCase();
  }

  return siteIdFromHost(host);
}

export function getSiteBaseUrl(siteId: string): string {
  const normalized = resolveSiteId(siteId);

  if (normalized === DEFAULT_SITE_ID) {
    return DEFAULT_SITE_URL;
  }

  if (normalized.includes("localhost") || normalized.includes("127.0.0.1")) {
    return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  }

  if (normalized.includes(".")) {
    return `https://${normalized}`;
  }

  return `${DEFAULT_SITE_URL}/${normalized}`;
}

export function buildBlogListPath(siteId: string, page = 1): string {
  const normalized = resolveSiteId(siteId);
  const basePath = normalized === DEFAULT_SITE_ID ? "/blog" : `/${normalized}/blog`;

  if (page > 1) {
    return `${basePath}?page=${page}`;
  }

  return basePath;
}

export function buildBlogPostPath(siteId: string, slug: string): string {
  const normalized = resolveSiteId(siteId);
  const basePath = normalized === DEFAULT_SITE_ID ? "/blog" : `/${normalized}/blog`;

  return `${basePath}/${encodeURIComponent(slug)}`;
}

function buildApiUrl(path: string, query?: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        search.set(key, String(value));
      }
    }
  }

  const suffix = search.toString();
  return `${BACKEND_BASE_URL}${path}${suffix ? `?${suffix}` : ""}`;
}

async function upstreamFetch<T>(url: string, revalidate = BLOG_REVALIDATE_SECONDS): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate },
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Blog API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchBlogPostsBySite(
  siteId: string,
  options?: { page?: number; limit?: number; revalidate?: number },
): Promise<BlogListResponse> {
  const page = options?.page || 1;
  const limit = options?.limit || 9;

  const url = buildApiUrl("/api/posts", {
    siteId: resolveSiteId(siteId),
    page,
    limit,
  });

  try {
    return await upstreamFetch<BlogListResponse>(url, options?.revalidate);
  } catch (error) {
    return {
      success: false,
      data: [],
      totalPages: 1,
      message: error instanceof Error ? error.message : "Unable to fetch posts",
    };
  }
}

export async function fetchBlogPostBySlug(
  siteId: string,
  slug: string,
  revalidate = BLOG_REVALIDATE_SECONDS,
): Promise<BlogPost | null> {
  const url = buildApiUrl(`/api/posts/${encodeURIComponent(slug)}`, {
    siteId: resolveSiteId(siteId),
  });

  let payload: BlogPostResponse;

  try {
    payload = await upstreamFetch<BlogPostResponse>(url, revalidate);
  } catch {
    return null;
  }

  if (!payload.success) {
    return null;
  }

  return payload.data;
}

export async function fetchAllBlogEntriesForSite(
  siteId: string,
  revalidate = BLOG_REVALIDATE_SECONDS,
): Promise<{ success: boolean; posts: BlogPost[]; message?: string }> {
  const bySlug = new Map<string, BlogPost>();
  let page = 1;
  let totalPages = 1;
  let anySuccess = false;
  let lastMessage: string | undefined;

  do {
    const result = await fetchBlogPostsBySite(siteId, {
      page,
      limit: 100,
      revalidate,
    });

    if (!result.success) {
      lastMessage = result.message;
      break;
    }

    anySuccess = true;

    for (const post of result.data || []) {
      if (post.slug && !bySlug.has(post.slug)) {
        bySlug.set(post.slug, post);
      }
    }

    totalPages = Math.max(1, result.totalPages || 1);
    page += 1;
  } while (page <= totalPages);

  return {
    success: anySuccess,
    posts: Array.from(bySlug.values()),
    message: lastMessage,
  };
}

export async function fetchAllBlogSlugsForSite(
  siteId: string,
  revalidate = BLOG_REVALIDATE_SECONDS,
): Promise<string[]> {
  const { posts } = await fetchAllBlogEntriesForSite(siteId, revalidate);
  return posts.map((post) => post.slug);
}

export function getPostAuthorName(post: BlogPost): string {
  const raw =
    typeof post.author === "string"
      ? post.author.trim()
      : post.author?.name?.trim() || "";

  if (!raw || EDITORIAL_AUTHOR_ALIASES.has(raw.toLowerCase())) {
    return "ABCD Health Editorial Team";
  }

  if (/^dr\.?\s*ashish\s+kalla$/i.test(raw)) {
    return "Dr. Ashish Kalla";
  }

  return raw;
}

export function getPostImage(post: BlogPost): string {
  const raw = post.featuredImage || post.imageUrl || post.image || DEFAULT_IMAGE;
  return raw.replace(/^https?:\/\/abcd\.health(?=\/|$)/i, "https://www.abcd.health");
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => {
      const num = Number(code);
      return Number.isFinite(num) ? String.fromCharCode(num) : "";
    });
}

function stripTags(value: string): string {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function stripSeoMetadataArtifacts(content: string): string {
  if (!content) return "";

  const seoLabelPattern = [
    "meta\\s*title",
    "meta\\s*description",
    "seo\\s*title",
    "seo\\s*description",
    "focus\\s*keyword",
    "focus\\s*keywords",
    "keywords",
    "slug",
    "canonical\\s*url",
  ].join("|");

  const htmlSeoLine = new RegExp(
    `<(?:p|div|li)[^>]*>\\s*(?:<strong>|<b>)?\\s*(?:${seoLabelPattern})\\s*:?\\s*(?:<\\/strong>|<\\/b>)?[\\s\\S]*?<\\/(?:p|div|li)>`,
    "gi",
  );

  const markdownSeoLine = new RegExp(
    `^\\s*(?:\\*\\*)?(?:${seoLabelPattern})\\s*:?\\s*.*$`,
    "gim",
  );

  return content.replace(htmlSeoLine, "").replace(markdownSeoLine, "").trim();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function normalizeInternalPath(rawPath: string): string {
  const match = rawPath.match(/^([^?#]*)(.*)$/);
  const pathname = match?.[1] || "/";
  const suffix = match?.[2] || "";
  const trimmedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const mapped = INTERNAL_LINK_REDIRECTS[trimmedPath.toLowerCase()] || trimmedPath;
  return `${mapped}${suffix}`;
}

function extractEmbeddedFaqs(html: string): BlogFaq[] {
  const faqHeadingMatch = html.match(
    /<h2\b[^>]*>\s*(?:frequently\s+asked\s+questions(?:\s*\(faqs?\))?|faqs?)\s*<\/h2>/i,
  );
  if (!faqHeadingMatch || faqHeadingMatch.index === undefined) {
    return [];
  }

  const afterHeading = html.slice(faqHeadingMatch.index + faqHeadingMatch[0].length);
  const nextH2Index = afterHeading.search(/<h2\b/i);
  const faqSection = nextH2Index === -1 ? afterHeading : afterHeading.slice(0, nextH2Index);

  const faqs: BlogFaq[] = [];
  const pairRegex = /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;

  while ((match = pairRegex.exec(faqSection)) !== null) {
    const question = stripTags(match[1]);
    const answer = stripTags(match[2]);
    if (question && answer) {
      faqs.push({ question, answer });
    }
  }

  return faqs;
}

export function processPostContent(content: string): ProcessedContent {
  type Attrs = Record<string, string>;

  const cleanedContent = stripSeoMetadataArtifacts(content || "").replace(
    /^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i,
    "",
  );

  const sanitized = sanitizeHtml(cleanedContent, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "a",
      "img",
      "ul",
      "ol",
      "li",
      "blockquote",
      "strong",
      "em",
      "code",
      "pre",
      "hr",
      "br",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "span",
      "div",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      "*": ["id", "class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      h1: "h2",
      a: (tagName: string, attribs: Attrs) => {
        const rawHref = (attribs.href || "#").trim();
        const selfDomainMatch = rawHref.match(/^https?:\/\/(?:www\.)?abcd\.health(\/.*|$)/i);

        if (selfDomainMatch) {
          const internalHref = normalizeInternalPath(selfDomainMatch[1] || "/");
          const nextAttribs: Attrs = {
            ...attribs,
            href: internalHref,
          };
          delete nextAttribs.target;
          delete nextAttribs.rel;
          return { tagName, attribs: nextAttribs };
        }

        if (rawHref.startsWith("/") && !rawHref.startsWith("//")) {
          const internalHref = normalizeInternalPath(rawHref);
          const nextAttribs: Attrs = {
            ...attribs,
            href: internalHref,
          };
          delete nextAttribs.target;
          delete nextAttribs.rel;
          return { tagName, attribs: nextAttribs };
        }

        const isExternal = /^https?:\/\//i.test(rawHref);
        const nextAttribs: Attrs = {
          ...attribs,
          href: rawHref,
        };

        if (isExternal) {
          nextAttribs.rel = "noopener noreferrer";
          nextAttribs.target = "_blank";
        }

        return {
          tagName,
          attribs: nextAttribs,
        };
      },
      img: (tagName: string, attribs: Attrs) => ({
        tagName,
        attribs: {
          ...attribs,
          src: (attribs.src || "").replace(/^https?:\/\/abcd\.health(?=\/|$)/i, "https://www.abcd.health"),
          loading: "lazy",
          decoding: "async",
        },
      }),
    },
  });

  const extractedFaqs = extractEmbeddedFaqs(sanitized);

  const toc: TocItem[] = [];
  const seen = new Map<string, number>();

  const htmlWithHeadingIds = sanitized.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match: string, level: string, attrs: string, body: string) => {
      const headingText = stripTags(body);
      if (!headingText) {
        return match;
      }

      const existingIdMatch = attrs.match(/\sid=(?:"([^"]+)"|'([^']+)')/i);
      const existingId = (existingIdMatch?.[1] || existingIdMatch?.[2] || "").trim();
      const base = existingId || slugify(headingText) || "section";
      const currentCount = seen.get(base) || 0;
      seen.set(base, currentCount + 1);
      const id = currentCount === 0 ? base : `${base}-${currentCount + 1}`;

      toc.push({
        id,
        level: Number(level) as 2 | 3,
        text: headingText,
      });

      const cleanedAttrs = attrs.replace(/\sid=(?:"[^"]*"|'[^']*')/gi, "");
      return `<h${level}${cleanedAttrs} id="${id}">${body}</h${level}>`;
    },
  );

  const plainText = stripTags(sanitized);
  const words = plainText ? plainText.split(/\s+/).length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 220));

  return {
    html: htmlWithHeadingIds,
    toc,
    readingTimeMinutes,
    wordCount: words,
    faqs: extractedFaqs,
  };
}

export function absolutePostUrl(siteId: string, slug: string): string {
  return `${getSiteBaseUrl(siteId)}${buildBlogPostPath(siteId, slug)}`;
}

export type ResolvedArticleDates = {
  publishedDate: Date | null;
  modifiedDate: Date | null;
  publishedIso: string | null;
  modifiedIso: string | null;
  publishedLabel: string | null;
  modifiedLabel: string | null;
  shortPublishedLabel: string | null;
  shortModifiedLabel: string | null;
  isUpdated: boolean;
};

const IST_DAY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Kolkata",
});

const IST_LONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const IST_SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function parseValidDate(raw?: string | null): Date | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function resolveArticleDates(post: {
  publishedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}): ResolvedArticleDates {
  const publishedDate = parseValidDate(post.publishedAt) ?? parseValidDate(post.createdAt);
  const rawUpdated = parseValidDate(post.updatedAt);

  let modifiedDate: Date | null;
  if (publishedDate && rawUpdated) {
    modifiedDate = rawUpdated.getTime() >= publishedDate.getTime() ? rawUpdated : publishedDate;
  } else {
    modifiedDate = rawUpdated ?? publishedDate;
  }

  const isUpdated = Boolean(
    publishedDate &&
      modifiedDate &&
      IST_DAY_FORMATTER.format(modifiedDate) > IST_DAY_FORMATTER.format(publishedDate),
  );

  return {
    publishedDate,
    modifiedDate,
    publishedIso: publishedDate ? publishedDate.toISOString() : null,
    modifiedIso: modifiedDate ? modifiedDate.toISOString() : null,
    publishedLabel: publishedDate ? IST_LONG_DATE_FORMATTER.format(publishedDate) : null,
    modifiedLabel: modifiedDate ? IST_LONG_DATE_FORMATTER.format(modifiedDate) : null,
    shortPublishedLabel: publishedDate ? IST_SHORT_DATE_FORMATTER.format(publishedDate) : null,
    shortModifiedLabel: modifiedDate ? IST_SHORT_DATE_FORMATTER.format(modifiedDate) : null,
    isUpdated,
  };
}

export function toIsoDateString(value?: string): string | undefined {
  const parsed = parseValidDate(value);
  return parsed ? parsed.toISOString() : undefined;
}

export function formatPublishedDate(value?: string): string {
  const parsed = parseValidDate(value);
  return parsed ? IST_LONG_DATE_FORMATTER.format(parsed) : "";
}
