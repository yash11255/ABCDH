import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "seo-blog-backend.avengersxdeadpool.workers.dev",
      },
      {
        protocol: "https",
        hostname: "www.abcd.health",
      },
      {
        protocol: "https",
        hostname: "abcd.health",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.ucarecd.net",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/appointment",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/blog/insulin-resistance-symptoms-signs-you-should-not-ignore",
        destination: "/blog/insulin-resistance-symptoms",
        permanent: true,
      },
      {
        source: "/blog/glp-1-treatment-for-adiposity-based-chronic-disease-abcd",
        destination: "/blog/glp1-adiposity-based-chronic-disease-treatment",
        permanent: true,
      },
      {
        source: "/blog/bmi-vs-waist-to-height-ratio-which-is-more-accurate-for-health-risk",
        destination: "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
        permanent: true,
      },
      {
        source: "/blog/insulin-resistance-treatment-how-to-reverse-it-naturally-and-medically",
        destination: "/blog/insulin-resistance-treatment",
        permanent: true,
      },
      {
        source: "/blog/bmi-vs-waist-to-height-ratio",
        destination: "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
        permanent: true,
      },
      {
        source: "/blog/aace-obesity-guidelines-explained-what-changed-and-why-it-matters",
        destination: "/blog/aace-obesity-guidelines-explained",
        permanent: true,
      },
      {
        source: "/blog/aace-vs-abcd-whats-the-difference-in-obesity-diagnosis-and-treatment",
        destination: "/blog/aace-vs-abcd",
        permanent: true,
      },
      {
        source: "/blog/body-composition-testing-dexa-vs-bia-vs-waist-circumference",
        destination: "/blog/dexa-vs-bia-vs-waist-body-composition-testing",
        permanent: true,
      },
      {
        source: "/blog/obesity-diagnosis-beyond-bmi-why-waist-circumference-and-blood-tests-matter",
        destination: "/blog/obesity-diagnosis-beyond-bmi",
        permanent: true,
      },
      {
        source: "/blog/why-rapid-weight-loss-can-cause-muscle-loss-and-worsen-metabolic-health",
        destination: "/blog/rapid-weight-loss-muscle-loss-metabolic-health",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|css|js)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
