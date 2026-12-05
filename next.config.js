const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy. The site loads nothing from other domains (Stripe
// is a full-page redirect, Vercel Analytics is served from /_vercel on this
// domain), so everything is 'self' — except connect-src, which also allows the
// FREAK CARD Supabase project: Personalizar uploads designs there
// (src/lib/designUploads.ts).
// 'unsafe-inline' scripts: Next inlines its page data in <script> tags; the
// alternative (per-request nonces) would turn off static pre-rendering.
// It still blocks scripts from any other domain. Dev needs 'unsafe-eval'.
// If you add an external service (embed, font CDN, chat widget), add its
// domain to the matching directive or the browser will block it.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://ckqhzjicmtbowuikrerw.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // `next dev` run by an AI agent writes an AGENTS.md pointing at Next's docs.
  // This project's agent guide is CLAUDE.md, so don't generate it.
  agentRules: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
