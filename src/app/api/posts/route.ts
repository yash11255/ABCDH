import { NextRequest, NextResponse } from "next/server";
import { fetchSanityBlogList } from "@/lib/sanityBlog";

const SANITY_SITE_ID = process.env.NEXT_PUBLIC_SANITY_SITE_ID || "abcd-health";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = Number(sp.get("page") || 1) || 1;
  const limit = Number(sp.get("limit") || 10) || 10;
  const search = sp.get("search") || "";

  const result = await fetchSanityBlogList({
    siteId: SANITY_SITE_ID,
    page,
    limit,
    search,
    revalidate: 0,
  });

  return NextResponse.json(result, { status: result.status });
}
