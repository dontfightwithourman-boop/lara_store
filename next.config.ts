import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The root layout lives under app/[locale], so the built-in /_not-found page
  // has no static root layout to attach to. This handler replaces it.
  experimental: { globalNotFound: true },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ];
    if (process.env.NODE_ENV === "production") {
      headers.push({ key: "Strict-Transport-Security", value: "max-age=15552000; includeSubDomains" });
    }
    return [{ source: "/(.*)", headers }];
  },
  async redirects() {
    return [{ source: "/", destination: "/fa", permanent: false }];
  },
};

export default nextConfig;
