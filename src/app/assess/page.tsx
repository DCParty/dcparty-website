import type { Metadata } from "next";
import { AssessForm } from "@/components/assess/AssessForm";
import { DarkShell } from "@/components/site/ui";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { LEAD_PAGES, LEAD_SOURCES, PLAN_PARAMS } from "@/lib/assess";
import { pageMetadata } from "@/lib/page-metadata";
import { DEFAULT_CALENDLY_URL } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "預約 15 分鐘免費評估",
  description: "回答 5 個簡短問題，我們會先看過你的官網與社群現況，在 15 分鐘線上會議中建議適合的官網與行銷素材方案。",
  path: "/assess",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AssessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const type = LEAD_SOURCES.find((s) => s === one(sp.type));
  const plan = PLAN_PARAMS.find((p) => p === one(sp.plan));
  const from = LEAD_PAGES.find((p) => p === one(sp.from));

  return (
    <DarkShell>
      <SiteNav minimal />
      <main>
        <AssessForm source={type} plan={plan} from={from} calendlyUrl={process.env.CALENDLY_URL || DEFAULT_CALENDLY_URL} calendlyProjectUrl={process.env.CALENDLY_PROJECT_URL || ""} />
      </main>
      <SiteFooter minimal />
    </DarkShell>
  );
}
