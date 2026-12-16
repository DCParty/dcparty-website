import type { Metadata } from "next";
import { AssessForm } from "@/components/assess/AssessForm";
import { DarkShell } from "@/components/site/ui";
import { SiteNav } from "@/components/site/SiteNav";
import { LEAD_SOURCES, PLAN_PARAMS } from "@/lib/assess";

const title = "預約 15 分鐘免費評估";
const description = "回答 5 個簡短問題，我們會先看過你的品牌與廣告現況，在 15 分鐘線上會議中建議適合的 AI 廣告與轉換產線方案。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/assess" },
  openGraph: { title: `${title} | DCParty`, description, url: "/assess" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AssessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const type = LEAD_SOURCES.find((s) => s === one(sp.type));
  const plan = PLAN_PARAMS.find((p) => p === one(sp.plan));

  return (
    <DarkShell>
      <SiteNav minimal />
      <main>
        <AssessForm source={type} plan={plan} calendlyUrl={process.env.CALENDLY_URL || ""} calendlyProjectUrl={process.env.CALENDLY_PROJECT_URL || ""} />
      </main>
    </DarkShell>
  );
}
