import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// Dokud web nemá na Vercelu vlastní doménu, je testovací a nepatří do vyhledávačů
const testing = Boolean(process.env.VERCEL_PROJECT_PRODUCTION_URL?.endsWith(".vercel.app"));

// Co smí stránka načítat a odkud. Administrace navíc potřebuje GitHub.
function csp(admin: boolean) {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline'${admin ? " https://fonts.googleapis.com" : ""}`,
    `font-src 'self'${admin ? " https://fonts.gstatic.com" : ""}`,
    `img-src 'self' data: blob:${admin ? " https://avatars.githubusercontent.com https://raw.githubusercontent.com" : ""}`,
    `connect-src 'self'${admin ? " https://api.github.com https://raw.githubusercontent.com" : ""}${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

const common = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ...(testing ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Méně velikostí = větší šance, že je fotka už připravená z minulé návštěvy
  images: { deviceSizes: [640, 828, 1200, 1920], imageSizes: [256, 384] },
  // Stránky s akcemi se obnovují i za provozu, potřebují proto obsah po ruce
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  async headers() {
    return [
      { source: "/:path*", headers: common },
      { source: "/((?!keystatic).*)", headers: [{ key: "Content-Security-Policy", value: csp(false) }] },
      { source: "/keystatic/:path*", headers: [{ key: "Content-Security-Policy", value: csp(true) }] },
    ];
  },
};

export default nextConfig;
