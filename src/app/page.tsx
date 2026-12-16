import { getPartnerLogos, getPublishedWorks } from "@/lib/notion";
import { pickHomeCases, pickLogoWall } from "@/lib/cases";
import { FAQS } from "@/components/home/data";
import { HomePage } from "@/components/home/HomePage";
import { SITE_URL } from "@/lib/site-config";

/** 每小時向 Notion 拉取一次案例與合作品牌 */
export const revalidate = 3600;

export function generateMetadata() {
  return { alternates: { canonical: SITE_URL } };
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default async function Home() {
  const [works, partnerLogos] = await Promise.all([getPublishedWorks(), getPartnerLogos()]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <HomePage works={pickHomeCases(works)} logos={pickLogoWall(partnerLogos, works)} />
    </>
  );
}
