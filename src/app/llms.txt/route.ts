import { DEFAULT_SITE_ID, type BlogPost, fetchAllBlogEntriesForSite } from "@/lib/blog";
import { REQUIRED_SEO_BLOG_POSTS } from "@/lib/seo-blog-content";
import { SEO_TOPIC_PAGES } from "@/lib/seo-content";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const bySlug = new Map<string, BlogPost>();

  try {
    const { posts } = await fetchAllBlogEntriesForSite(DEFAULT_SITE_ID, revalidate);
    for (const post of posts) {
      if (post.slug && !bySlug.has(post.slug)) {
        bySlug.set(post.slug, post);
      }
    }
  } catch {
    // Resilient fallback when CMS is unavailable
  }

  for (const fallbackPost of REQUIRED_SEO_BLOG_POSTS) {
    if (fallbackPost.slug && !bySlug.has(fallbackPost.slug)) {
      bySlug.set(fallbackPost.slug, fallbackPost);
    }
  }

  const lines: string[] = [
    "# ABCD Health",
    "",
    "> Educational clinical portal on Adiposity-Based Chronic Disease (ABCD), a complication-centric diagnostic framework introduced by the American Association of Clinical Endocrinology (AACE) and the American College of Endocrinology (ACE) in 2017.",
    "",
    `ABCD Health (${SITE_URL}) provides structured educational resources for patients, caregivers, and clinicians on adiposity pathophysiology, four-stage complication classification, cardiometabolic risk, and evidence-based chronic disease management beyond BMI alone. Adiposity-Based Chronic Disease as a diagnostic term originates from the AACE/ACE 2017 position statement (https://pro.aace.com/clinical-guidance/2017-position-statement-adiposity-based-chronic-disease-new-diagnostic-term). Content on this portal is educational and is not a substitute for individualized clinical diagnosis or emergency care.`,
    "",
    "## Clinical Leadership & Transparency",
    "",
    `- [Dr. Ashish Kalla](${SITE_URL}/dr-ashish-kalla): MBBS, DNB (General Medicine), FCCM · Medical Council of India (MCI) Reg. 08/33770 (2008, Active). Longevity, Metabolic Health and Internal Medicine Specialist (Online consultations · Gurugram & Delhi NCR). Founder of ABCD Health, Founder of iMedi Health, and Founding clinical partner and Chief Clinical Officer at UN:BLOC.`,
    "",
    "## Core Clinical & Educational Guides",
    "",
    `- [ABCD Health Portal Home](${SITE_URL}): Overview of the Adiposity-Based Chronic Disease framework, staging model, and topic hub.`,
    `- [About ABCD](${SITE_URL}/about): Medical definition, core principles, and why complication-centric care replaces BMI-only labels.`,
    `- [ABCD Stages](${SITE_URL}/stages): Four-stage ABCD classification model from Stage 1 (At Risk) through Stage 4 (Advanced).`,
    `- [Systemic Complications](${SITE_URL}/complications): Metabolic, biomechanical, cardiovascular, and psychological complications of adiposopathy.`,
    `- [Clinical Resources](${SITE_URL}/resources): Educational staging tools, clinical guidelines, and metabolic assessment references.`,
    `- [Knowledge Base](${SITE_URL}/knowledge-base): Pathophysiology taxonomy covering ectopic fat deposition, lipotoxicity, and endocrine dysfunction.`,
    `- [Frequently Asked Questions](${SITE_URL}/faq): Clinical answers on ABCD terminology, staging criteria, insulin resistance, and metabolic syndrome.`,
    `- [Dr. Ashish Kalla Profile](${SITE_URL}/dr-ashish-kalla): Verified medical qualifications, MCI registration details, clinical focus, and roles.`,
    `- [ABCD Health Blog](${SITE_URL}/blog): Long-form educational articles on metabolic health, staging, biomarkers, and complication management.`,
    `- [Contact ABCD Health](${SITE_URL}/contact): Educational framework inquiries, portal support, and institutional partnerships.`,
    "",
    "## ABCD Topic Guides",
    "",
    ...SEO_TOPIC_PAGES.map(
      (topic) => `- [${topic.h1}](${SITE_URL}/${topic.slug}): ${topic.metaDescription}`,
    ),
    "",
    "## Published Educational Articles",
    "",
    ...Array.from(bySlug.values()).map((post) => {
      const summary = (post.excerpt || post.metaDescription || "").replace(/\s+/g, " ").trim();
      const suffix = summary ? `: ${summary}` : "";
      return `- [${post.title}](${SITE_URL}/blog/${encodeURIComponent(post.slug)})${suffix}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
