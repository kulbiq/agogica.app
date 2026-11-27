/** @type {import('next').NextConfig} */
// Headers every response carries. A script-src policy is not among them: the App Router
// inlines its own scripts on every page, so that needs per-request nonces (see README).
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // PostHog (EU Cloud) through our own origin - lib/analytics.ts uses api_host "/ingest".
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  // PostHog's API uses trailing slashes; don't redirect them away.
  skipTrailingSlashRedirect: true,
  // Product docs are Markdown read at request time (lib/docs.ts): ship them with these routes.
  outputFileTracingIncludes: {
    "/composer": ["./content/docs/composer/**"],
    "/composer/docs/[[...page]]": ["./content/docs/composer/**"],
  },
};

export default nextConfig;
