import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "prod-files-secure.s3.us-east-1.amazonaws.com" },
      { protocol: "https", hostname: "*.notion.so" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "opengraph.githubassets.com" },
      { protocol: "https", hostname: "image.thum.io" },
      { protocol: "https", hostname: "api.microlink.io" },
    ],
  },
  async redirects() {
    // 一律回 301（permanent: true 會回 308，規格要求 301）
    return [
      // 這幾個路徑曾是誤放在本站的 DC Films 頁面（DC Films 在 dcfilms-website repo），一律導回首頁
      { source: "/about", destination: "/", statusCode: 301 },
      { source: "/contact", destination: "/", statusCode: 301 },
      { source: "/projects/:path*", destination: "/", statusCode: 301 },
      // 2026-12 改版：舊的訂閱頁、服務頁、示範作品集頁導向新首頁對應區塊
      // /services 與 /services/* 維持轉址，不恢復獨立服務頁；sitemap 也不再列出這些網址
      { source: "/subscribe", destination: "/#pricing", statusCode: 301 },
      { source: "/services", destination: "/#engines", statusCode: 301 },
      { source: "/services/:path*", destination: "/#engines", statusCode: 301 },
      { source: "/portfolio", destination: "/#work", statusCode: 301 },
      // 案例只有單頁（/works/[slug]），沒有列表頁；列表就是首頁的案例區塊
      { source: "/works", destination: "/#work", statusCode: 301 },
    ];
  },
};

export default nextConfig;
