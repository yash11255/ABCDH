import type { Metadata } from "next";

function normalizeSiteUrl(raw?: string): string {
  const fallback = "https://www.abcd.health";
  const cleaned = (raw || fallback).trim().replace(/\/+$/, "");
  return cleaned.replace(/^https?:\/\/abcd\.health(?=\/|$)/i, "https://www.abcd.health");
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const SITE_NAME = "ABCD Health";
export const DEFAULT_IMAGE = "/PHOTO-2026-03-01-10-33-42.jpg";

export function formatSeoTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) {
    return SITE_NAME;
  }
  if (/abcd\s+health/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed} | ${SITE_NAME}`;
}

type MetadataInput = {
  title: string;
  description: string;
  canonicalPath: string;
  type?: "website" | "article" | "profile";
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
};

export function buildSeoMetadata({
  title,
  description,
  canonicalPath,
  type = "article",
  image = DEFAULT_IMAGE,
  imageAlt,
  publishedTime,
  modifiedTime,
  keywords,
}: MetadataInput): Metadata {
  const fullTitle = formatSeoTitle(title);
  const resolvedAlt = imageAlt || fullTitle;

  return {
    title: fullTitle,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: canonicalPath,
      type,
      locale: "en_US",
      images: [{ url: image, alt: resolvedAlt }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function getAbsoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^https?:\/\/abcd\.health(?=\/|$)/i, "https://www.abcd.health");
  }
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
