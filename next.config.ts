import type { NextConfig } from "next";
import path from "path";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["pg", "bcryptjs"],
  // Former URLs of corrected exams (permanent redirects). Other aliases are resolved in the exam page itself.
  async redirects() {
    return [
      { source: "/exams/snueee", destination: "/exams/snucee", permanent: true },
      { source: "/exams/snuee", destination: "/exams/snucee", permanent: true },
      { source: "/exams/ame", destination: "/exams/aeee", permanent: true },
    ];
  },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default config;