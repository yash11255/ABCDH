import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { DEFAULT_SITE_ID, resolveSiteId } from "@/lib/blog";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ siteId: string; slug: string }>;
};

export function generateStaticParams(): Array<{ siteId: string; slug: string }> {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { siteId: rawSiteId, slug } = await params;
  const siteId = resolveSiteId(rawSiteId);

  if (siteId === DEFAULT_SITE_ID) {
    return {
      title: "ABCD Health Blog",
      alternates: { canonical: `/blog/${encodeURIComponent(slug)}` },
      robots: { index: false, follow: true },
    };
  }

  return {
    title: "Not Found",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function SiteBlogPostPage({ params }: PageProps) {
  const { siteId: rawSiteId, slug } = await params;
  const siteId = resolveSiteId(rawSiteId);

  if (siteId === DEFAULT_SITE_ID) {
    permanentRedirect(`/blog/${encodeURIComponent(slug)}`);
  }

  notFound();
}
