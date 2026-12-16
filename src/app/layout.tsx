import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProviders } from "@/components/AppProviders";
import { MetaPixel } from "@/components/MetaPixel";
import { CONTACT_EMAIL, DCFILMS_URL, LEGAL_ENTITY_NAME } from "@/lib/site-config";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-21SELK56GY";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

const siteName = "DCParty";
const siteTitle = `${siteName} × DC Films — AI 廣告與轉換產線月訂服務`;
const siteDesc =
  "DC Films 旗下 AI 數位創意團隊。用單一月費啟動 AI 廣告與轉換產線：30 秒內 AI 效能廣告短片、轉換視覺設計與高成交活動頁，每月固定節奏交付。季約制，月費 NT$29,800 起（未稅）。";
const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

export const metadata: Metadata = {
  metadataBase: baseUrl ? new URL(baseUrl) : undefined,
  title: { default: siteTitle, template: `%s | ${siteName}` },
  description: siteDesc,
  keywords: [
    "AI 廣告影片",
    "廣告素材",
    "效能廣告短片",
    "廣告視覺設計",
    "活動頁",
    "Landing Page",
    "月訂服務",
    "DCParty",
    "DC Films",
  ],
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName,
    url: baseUrl || "https://www.dcparty.co",
    title: siteTitle,
    description: siteDesc,
    images: [
      {
        url: "https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/mupeng-co.png",
        width: 1200,
        height: 630,
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDesc,
    images: ["https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/mupeng-co.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${baseUrl || "https://example.com"}/#organization`,
      name: siteName,
      legalName: LEGAL_ENTITY_NAME,
      url: baseUrl || "https://example.com",
      email: CONTACT_EMAIL,
      description: siteDesc,
      address: {
        "@type": "PostalAddress",
        streetAddress: "南京東路五段250巷36弄46號4F",
        addressLocality: "松山區",
        addressRegion: "台北市",
        postalCode: "105",
        addressCountry: "TW",
      },
      parentOrganization: { "@type": "Organization", name: "DC Films", url: DCFILMS_URL },
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl || "https://example.com"}/#website`,
      url: baseUrl || "https://example.com",
      name: siteName,
      description: siteDesc,
      inLanguage: "zh-Hant",
      publisher: { "@id": `${baseUrl || "https://example.com"}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@200;400;700;900&family=Montserrat:wght@200..900&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>
        {META_PIXEL_ID && <MetaPixel pixelId={META_PIXEL_ID} />}
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
