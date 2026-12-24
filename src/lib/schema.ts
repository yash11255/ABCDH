import { resolveArticleDates, type BlogFaq, type BlogPost } from "@/lib/blog";
import { DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

type QuestionAnswer = {
  question: string;
  answer: string;
};

type BreadcrumbItem = {
  name: string;
  path: string;
};

type CollectionItem = {
  name: string;
  description?: string;
  url?: string;
};

const LOGO_PATH = DEFAULT_IMAGE;

export const SCHEMA_IDS = {
  website: `${SITE_URL}/#website`,
  organization: `${SITE_URL}/#organization`,
  founder: `${SITE_URL}/#dr-ashish-kalla`,
  medicalCondition: `${SITE_URL}/#adiposity-based-chronic-disease`,
};

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^https?:\/\/abcd\.health(?=\/|$)/i, "https://www.abcd.health");
  }

  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLd(payload: unknown) {
  return JSON.stringify(payload).replace(/</g, "\\u003c");
}

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": SCHEMA_IDS.organization,
    name: SITE_NAME,
    alternateName: ["ABCD Clinical Portal", "Adiposity-Based Chronic Disease Health"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(LOGO_PATH),
    },
    image: absoluteUrl(LOGO_PATH),
    description:
      "ABCD Health provides educational information about adiposity-based chronic disease and related health conditions.",
    founder: { "@id": SCHEMA_IDS.founder },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-81309-06807",
        contactType: "customer support",
        email: "abcdhealth0@gmail.com",
        areaServed: "IN",
        availableLanguage: ["en"],
      },
      {
        "@type": "ContactPoint",
        contactType: "human resources",
        email: "abcdhealth0@gmail.com",
        areaServed: "IN",
        availableLanguage: ["en"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Two Horizon Centre, Level 6, Golf Course Road",
      addressLocality: "Gurugram",
      addressRegion: "Haryana",
      postalCode: "122002",
      addressCountry: "IN",
    },
    sameAs: ["https://www.instagram.com/abcd_health/"],
  };
}

export function personNode() {
  return {
    "@type": "Person",
    "@id": SCHEMA_IDS.founder,
    name: "Dr. Ashish Kalla",
    identifier: {
      "@type": "PropertyValue",
      propertyID: "Medical Council of India registration number",
      value: "08/33770",
      description: "Medical Council of India (MCI), registered in 2008; status: Active",
    },
    honorificPrefix: "Dr.",
    url: absoluteUrl("/dr-ashish-kalla"),
    image: absoluteUrl("/dr-ashish-kalla-profile.jpeg"),
    sameAs: ["https://www.drashishkalla.com", "https://drashishkalla.com/about-us"],
    jobTitle: "Longevity, Metabolic Health and Internal Medicine | Founding Clinical Partner & Chief Clinical Officer — UN:BLOC",
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        name: "MBBS",
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "DNB (General Medicine)",
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "FCCM",
      },
    ],
    knowsAbout: [
      "Internal medicine",
      "Metabolic health",
      "Diabetes",
      "Obesity",
      "Thyroid conditions",
      "Hypertension",
      "Preventive medicine",
      "Adiposity-Based Chronic Disease",
    ],
    affiliation: [
      { "@type": "Organization", name: "UN:BLOC" },
      { "@type": "Organization", name: "IMEDI.HEALTH" },
      { "@id": SCHEMA_IDS.organization },
    ],
  };
}

export function medicalConditionNode() {
  return {
    "@type": "MedicalCondition",
    "@id": SCHEMA_IDS.medicalCondition,
    name: "Adiposity-Based Chronic Disease",
    alternateName: ["ABCD", "Adiposity Based Chronic Disease", "Adiposity-related chronic disease"],
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": SCHEMA_IDS.website,
    name: SITE_NAME,
    alternateName: "ABCD Clinical Portal",
    url: SITE_URL,
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
    inLanguage: "en",
  };
}

export function globalSchemaGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [websiteNode(), organizationNode(), personNode(), medicalConditionNode()],
  };
}

export function breadcrumbNode(path: string, items: BreadcrumbItem[]) {
  const currentUrl = absoluteUrl(path);
  const allItems = [{ name: "Home", path: "/" }, ...items];

  return {
    "@type": "BreadcrumbList",
    "@id": `${currentUrl}#breadcrumb`,
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function faqGraphNode(path: string, name: string, faqs: QuestionAnswer[], description?: string) {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    url: absoluteUrl(path),
    name,
    ...(description ? { description } : {}),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function faqPageNode(path: string, name: string, faqs: QuestionAnswer[], description?: string) {
  return {
    "@context": "https://schema.org",
    ...faqGraphNode(path, name, faqs, description),
  };
}

export function webpageNode(
  path: string,
  name: string,
  description: string,
  type: string | string[] = "WebPage",
) {
  return {
    "@type": type,
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "en",
    isPartOf: {
      "@id": SCHEMA_IDS.website,
    },
    publisher: {
      "@id": SCHEMA_IDS.organization,
    },
    breadcrumb: {
      "@id": `${absoluteUrl(path)}#breadcrumb`,
    },
  };
}

export function simpleWebPageGraph(path: string, name: string, description: string, breadcrumbs: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [webpageNode(path, name, description), breadcrumbNode(path, breadcrumbs)],
  };
}

export function medicalPageGraph({
  path,
  name,
  description,
  faqs = [],
  breadcrumbs,
  mainContentOfPage,
}: {
  path: string;
  name: string;
  description: string;
  faqs?: QuestionAnswer[];
  breadcrumbs: BreadcrumbItem[];
  mainContentOfPage?: string[];
}) {
  const nodes: unknown[] = [
    {
      ...webpageNode(path, name, description, ["WebPage", "MedicalWebPage"]),
      about: {
        "@id": SCHEMA_IDS.medicalCondition,
      },
      audience: {
        "@type": "MedicalAudience",
        audienceType: "Patients and healthcare professionals",
      },
      medicalSpecialty: ["Endocrinology", "Metabolic health", "Obesity medicine"],
      ...(mainContentOfPage ? { mainContentOfPage } : {}),
    },
    breadcrumbNode(path, breadcrumbs),
  ];

  if (faqs.length > 0) {
    nodes.push(faqGraphNode(path, name, faqs, description));
  }

  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

export function seoTopicGraph({
  path,
  title,
  description,
  faqs,
  dateModified,
}: {
  path: string;
  title: string;
  description: string;
  faqs: QuestionAnswer[];
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...webpageNode(path, title, description, ["WebPage", "MedicalWebPage"]),
        about: {
          "@id": SCHEMA_IDS.medicalCondition,
        },
        audience: {
          "@type": "MedicalAudience",
          audienceType: "Patients and healthcare professionals",
        },
        medicalSpecialty: ["Endocrinology", "Metabolic health", "Obesity medicine"],
        lastReviewed: dateModified,
        reviewedBy: {
          "@id": SCHEMA_IDS.organization,
        },
      },
      {
        "@type": "Article",
        "@id": `${absoluteUrl(path)}#article`,
        headline: title,
        description,
        mainEntityOfPage: {
          "@id": `${absoluteUrl(path)}#webpage`,
        },
        datePublished: dateModified,
        dateModified,
        author: {
          "@id": SCHEMA_IDS.organization,
        },
        reviewedBy: {
          "@id": SCHEMA_IDS.organization,
        },
        publisher: {
          "@id": SCHEMA_IDS.organization,
        },
        image: absoluteUrl(LOGO_PATH),
        about: {
          "@id": SCHEMA_IDS.medicalCondition,
        },
      },
      breadcrumbNode(path, [{ name: title, path }]),
      faqGraphNode(path, title, faqs, description),
    ],
  };
}

export function collectionPageGraph({
  path,
  name,
  description,
  breadcrumbs,
  items,
  type = "CollectionPage",
}: {
  path: string;
  name: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  items: CollectionItem[];
  type?: "CollectionPage" | "Blog";
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webpageNode(path, name, description, type),
      breadcrumbNode(path, breadcrumbs),
      {
        "@type": "ItemList",
        "@id": `${absoluteUrl(path)}#itemlist`,
        name,
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: item.name,
            ...(item.description ? { description: item.description } : {}),
            ...(item.url ? { url: absoluteUrl(item.url) } : {}),
          },
        })),
      },
    ],
  };
}

export function contactPageGraph() {
  const path = "/contact";
  const name = "Contact ABCD Health";
  const description =
    "Contact ABCD Health for ABCD framework questions, educational resource inquiries, partnerships, careers, and technical assistance.";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...webpageNode(path, name, description, "ContactPage"),
        mainEntity: {
          "@id": SCHEMA_IDS.organization,
        },
      },
      breadcrumbNode(path, [{ name: "Contact", path }]),
    ],
  };
}

export function doctorProfileGraph() {
  const path = "/dr-ashish-kalla";
  const name = "Dr. Ashish Kalla";
  const description =
    "Profile of Dr. Ashish Kalla, a Longevity, Metabolic Health and Internal Medicine Specialist in Gurugram with more than 20 years of clinical experience.";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...webpageNode(path, name, description, "ProfilePage"),
        mainEntity: {
          "@id": SCHEMA_IDS.founder,
        },
        about: {
          "@id": SCHEMA_IDS.founder,
        },
      },
      breadcrumbNode(path, [{ name, path }]),
    ],
  };
}

export function blogPostingGraph({
  path,
  post,
  title,
  description,
  authorName,
  image,
  breadcrumbs,
  faqs = [],
}: {
  path: string;
  post: BlogPost;
  title: string;
  description: string;
  authorName: string;
  image: string;
  breadcrumbs: BreadcrumbItem[];
  faqs?: BlogFaq[];
}) {
  const isFounderAuthor = /^dr\.?\s*ashish\s+kalla$/i.test(authorName.trim());
  const { publishedIso: publishedDate, modifiedIso: modifiedDate } = resolveArticleDates(post);

  const authorEntity = isFounderAuthor
    ? {
        "@type": "Person",
        "@id": SCHEMA_IDS.founder,
        name: "Dr. Ashish Kalla",
        url: absoluteUrl("/dr-ashish-kalla"),
      }
    : {
        "@type": "Organization",
        "@id": SCHEMA_IDS.organization,
        name: "ABCD Health Editorial Team",
        url: SITE_URL,
      };

  const nodes: unknown[] = [
    webpageNode(path, title, description),
    breadcrumbNode(path, breadcrumbs),
    {
      "@type": "BlogPosting",
      "@id": `${absoluteUrl(path)}#blogposting`,
      headline: title,
      description,
      author: authorEntity,
      ...(publishedDate ? { datePublished: publishedDate } : {}),
      ...(modifiedDate ? { dateModified: modifiedDate } : {}),
      image: absoluteUrl(image),
      publisher: {
        "@id": SCHEMA_IDS.organization,
      },
      mainEntityOfPage: {
        "@id": `${absoluteUrl(path)}#webpage`,
      },
      about: {
        "@id": SCHEMA_IDS.medicalCondition,
      },
    },
  ];

  if (faqs.length > 0) {
    nodes.push(faqGraphNode(path, title, faqs, description));
  }

  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
