import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProviders } from "@/components/AppProviders";
import { MetaPixel } from "@/components/MetaPixel";
import { DEFAULT_OG_IMAGE } from "@/lib/page-metadata";
import { CONTACT_EMAIL, LEGAL_ENTITY_NAME, SITE_URL } from "@/lib/site-config";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-21SELK56GY";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

const siteName = "DCParty";
const siteTitle = `${siteName} — 品牌官網設計與每月行銷素材`;
const siteDesc =
  "DCParty 台北品牌官網與行銷素材設計團隊：形象官網建置與維護、活動頁設計、社群視覺包月（含貼文文案與排程發布）、社群短影音。季約制固定月費，NT$15,800 起（未稅）。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: siteTitle, template: `%s | ${siteName}` },
  description: siteDesc,
  keywords: [
    "DCParty",
    "品牌官網設計",
    "形象官網建置",
    "行銷素材設計",
    "社群視覺包月",
    "活動頁設計",
    "Landing Page 設計",
    "企業網站製作費用",
    "官網維護費用",
    "網頁設計月費",
    "社群貼文代操",
    "台北網站設計公司",
  ],
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName,
    // "./" 會依目前頁面路徑解析。不要寫死首頁網址，否則沒自己寫 openGraph 的子頁會把 og:url 指回首頁。
    url: "./",
    title: siteTitle,
    description: siteDesc,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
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
    images: [DEFAULT_OG_IMAGE],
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
      "@id": `${SITE_URL}/#organization`,
      name: siteName,
      legalName: LEGAL_ENTITY_NAME,
      url: SITE_URL,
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
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: siteName,
      description: siteDesc,
      inLanguage: "zh-Hant",
      publisher: { "@id": `${SITE_URL}/#organization` },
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
