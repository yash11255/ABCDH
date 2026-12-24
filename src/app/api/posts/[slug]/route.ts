import { NextRequest, NextResponse } from "next/server";
import { fetchSanityBlogBySlug } from "@/lib/sanityBlog";

const SANITY_SITE_ID = process.env.NEXT_PUBLIC_SANITY_SITE_ID || "abcd-health";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await fetchSanityBlogBySlug({
    siteId: SANITY_SITE_ID,
    slug,
    revalidate: 0,
  });

  return NextResponse.json(result, { status: result.status });
}
