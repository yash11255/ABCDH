import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { DEFAULT_SITE_ID, resolveSiteId } from "@/lib/blog";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{ page?: string }>;
};

export function generateStaticParams(): Array<{ siteId: string }> {
  return [];
}

function toPageNumber(value?: string): number {
  const parsed = Number(value || "1");
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { siteId: rawSiteId } = await params;
  const query = await searchParams;
  const currentPage = toPageNumber(query.page);
  const siteId = resolveSiteId(rawSiteId);

  if (siteId === DEFAULT_SITE_ID) {
    const targetPath = currentPage > 1 ? `/blog?page=${currentPage}` : "/blog";
    return {
      title: "ABCD Health Blog",
      alternates: { canonical: targetPath },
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

export default async function SiteBlogPage({ params, searchParams }: PageProps) {
  const { siteId: rawSiteId } = await params;
  const query = await searchParams;
  const currentPage = toPageNumber(query.page);
  const siteId = resolveSiteId(rawSiteId);

  if (siteId === DEFAULT_SITE_ID) {
    permanentRedirect(currentPage > 1 ? `/blog?page=${currentPage}` : "/blog");
  }

  notFound();
}
