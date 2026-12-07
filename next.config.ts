import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://region1.google-analytics.com",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProduction ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/**
 * Plan §b.2 — the 45 old URLs resolve as301s to the16 new destinations.
 * Pattern rules keep post slugs (/blog/:path* → /insights/:path*).
 */
const redirectRules = [
  { source: "/services/:path*", destination: "/systems", statusCode: 301 },
  { source: "/services", destination: "/systems", statusCode: 301 },
  { source: "/blog/:path*", destination: "/insights/:path*", statusCode: 301 },
  { source: "/blog", destination: "/insights", statusCode: 301 },
  { source: "/stack", destination: "/about#engineering", statusCode: 301 },
  { source: "/process", destination: "/systems#process", statusCode: 301 },
  { source: "/faq", destination: "/systems#faq", statusCode: 301 },
  { source: "/resources/:path*", destination: "/audit", statusCode: 301 },
  { source: "/resources", destination: "/audit", statusCode: 301 },
  { source: "/locations/:path*", destination: "/", statusCode: 301 },
  { source: "/locations", destination: "/", statusCode: 301 },
  { source: "/partners/:path*", destination: "/", statusCode: 301 },
  { source: "/partners", destination: "/", statusCode: 301 },
  { source: "/partner/:path*", destination: "/", statusCode: 301 },
  { source: "/partner", destination: "/", statusCode: 301 },
  { source: "/search", destination: "/", statusCode: 301 },
  { source: "/verify/:path*", destination: "/", statusCode: 301 },
  { source: "/verify", destination: "/", statusCode: 301 },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  redirects: async () => redirectRules,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86_400,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/dashboard/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
