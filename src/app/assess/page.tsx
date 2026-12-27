import type { Metadata } from "next";
import { Suspense } from "react";
import { AssessForm } from "@/components/assess/AssessForm";
import { AssessGuide } from "@/components/assess/AssessGuide";
import { DarkShell } from "@/components/site/ui";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { ASSESS_FAQS, ASSESS_META } from "@/lib/assess";
import { absoluteUrl, pageMetadata } from "@/lib/page-metadata";
import { DEFAULT_CALENDLY_URL, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata(ASSESS_META);

const url = absoluteUrl(ASSESS_META.path);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: `${ASSESS_META.title} | DCParty`,
      description: ASSESS_META.description,
      inLanguage: "zh-Hant",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首頁", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "預約 15 分鐘免費評估", item: url },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: ASSESS_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function AssessPage() {
  return (
    <DarkShell>
      <SiteNav minimal />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Suspense fallback={<AssessFormFallback />}>
          <AssessForm calendlyUrl={process.env.CALENDLY_URL || DEFAULT_CALENDLY_URL} calendlyProjectUrl={process.env.CALENDLY_PROJECT_URL || ""} />
        </Suspense>
        <AssessGuide />
      </main>
      <SiteFooter minimal />
    </DarkShell>
  );
}

function AssessFormFallback() {
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-6 pb-24 pt-32 md:px-8">
      <p className="m-0 text-sm tracking-[0.12em] text-[#E47057]">15 分鐘免費評估</p>
      <h1 className="m-0 text-[clamp(34px,3.6vw,46px)] font-black leading-[1.2]">先聊 15 分鐘，確認合作方向再開始。</h1>
      <p className="m-0 text-base text-[#A1A1A6]">正在載入評估表單…</p>
    </div>
  );
}
