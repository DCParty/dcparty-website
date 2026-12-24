import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { LANDING_FAQS, LANDING_META } from "@/components/landing/data";
import { ONE_TIME } from "@/components/home/data";
import { pickHomeCases } from "@/lib/cases";
import { getPublishedWorks } from "@/lib/notion";
import { PILOT_PRICE } from "@/lib/offer";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-config";

/** 案例與首頁同步，每小時向 Notion 拉取一次 */
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata(LANDING_META);

const url = `${SITE_URL}${LANDING_META.path}`;
const pilot = ONE_TIME.find((c) => c.key === "pilot")!;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: "活動頁設計",
      alternateName: ["Landing Page 設計", "一頁式網站設計"],
      serviceType: "活動頁設計",
      description: LANDING_META.description,
      url,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "台灣" },
      offers: { "@type": "Offer", name: pilot.name, price: pilot.price.replace(/\D/g, ""), priceCurrency: "TWD", description: `首次特價，每個品牌一次；未稅，原價 ${PILOT_PRICE.list}`, url },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首頁", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "活動頁設計", item: url },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: LANDING_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export default async function Page() {
  const works = pickHomeCases(await getPublishedWorks()).filter((w) => w.caseType === "真實專案");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LandingPage works={works} />
    </>
  );
}
