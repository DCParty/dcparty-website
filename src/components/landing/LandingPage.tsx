import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CASE_OFFER, CASE_OFFER_LIMIT, CASE_OFFER_ON } from "@/lib/offer";
import { ACCENT } from "@/lib/site-config";
import { CheckIcon, CtaBanner, DarkShell, SectionHead } from "@/components/site/ui";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { FaqSection } from "@/components/home/FaqSection";
import { OneTimeCardView } from "@/components/home/OneTimeCardView";
import { ONE_TIME, PLANS } from "@/components/home/data";
import { ClickDemo } from "./ClickDemo";
import { PartsSection } from "./PartsSection";
import { ScheduleSection } from "./ScheduleSection";
import { CASE_HREF, CASE_TERMS, LANDING_FAQS, LANDING_HERO, NOT_INCLUDED, PILOT_HREF, VS_ROWS, WHICH_FIRST, YOU_PREPARE, planHref } from "./data";

const PILOT = ONE_TIME.find((c) => c.key === "pilot")!;
/** 含活動頁配額的月訂方案（配額文字直接取自首頁定價表） */
const LP_PLANS = PLANS.flatMap((p) => {
  const row = p.rows.find((r) => r.label.startsWith("活動頁"));
  return row && !row.none ? [{ key: p.key, name: p.name, month: p.month, value: row.value, note: row.note }] : [];
});

function Hero() {
  return (
    <section id="top" className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-x-14 gap-y-14 px-6 pb-24 pt-32 md:px-8 lg:pt-36">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7 xl:pt-14">
        <p className="m-0 flex items-center gap-2.5 text-sm tracking-[0.08em] text-[#A1A1A6]">
          <span className="h-px w-6 flex-none" style={{ background: ACCENT }} aria-hidden />
          {LANDING_HERO.eyebrow}
        </p>
        <h1 className="m-0 text-[clamp(36px,4.6vw,60px)] font-black leading-[1.2] tracking-[-0.02em]">
          活動頁設計，
          <br />
          讓點了廣告的人
          <br />
          <span style={{ color: ACCENT }}>
            知道下一步<span className="text-white">。</span>
          </span>
        </h1>
        <p className="m-0 max-w-[560px] text-lg text-[#C7C7CC]">{LANDING_HERO.sub}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={PILOT_HREF} className="group inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand-red px-7 text-base font-bold text-white transition-colors hover:bg-brand-red-hover">
            {PILOT.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <a href="#price" className="inline-flex min-h-14 items-center rounded-full border border-[#34302F] px-6 text-base transition hover:border-[#46413F]">
            看費用與內容
          </a>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm text-[#A1A1A6]">
          {LANDING_HERO.facts.map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <CheckIcon size={14} className="text-[#E47057]" />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="w-full min-w-0 sm:w-auto sm:flex-[0_1_572px]">
        <ClickDemo />
      </div>
    </section>
  );
}

function VsSection() {
  return (
    <section id="vs" className="scroll-mt-20 border-t border-[#221F1E] lg:scroll-mt-24">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-24 md:px-8">
        <SectionHead eyebrow="活動頁與官網" title="活動頁和官網，該先做哪一個？" />
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[1.25fr_1fr]">
          <table className="w-full border-collapse self-start text-left text-[15px] leading-[1.6] md:text-base">
            <thead>
              <tr className="border-b border-[#3E3A39] align-bottom">
                <td className="w-[23%] pb-3" />
                <th scope="col" className="pb-3 pr-4 text-lg font-black text-[#E47057]">
                  活動頁
                </th>
                <th scope="col" className="pb-3 text-lg font-black">
                  官網
                </th>
              </tr>
            </thead>
            <tbody>
              {VS_ROWS.map(([label, lp, site]) => (
                <tr key={label} className="border-b border-[#2B2827] align-top">
                  <th scope="row" className="py-4 pr-3 text-sm font-normal text-[#A1A1A6]">
                    {label}
                  </th>
                  <td className="py-4 pr-4 font-bold">{lp}</td>
                  <td className="py-4 text-[#C7C7CC]">{site}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="m-0 flex flex-col gap-7">
            {WHICH_FIRST.map((w) => (
              <div key={w.when} className="flex flex-col gap-1.5">
                <dt className="text-lg font-black">{w.when}</dt>
                <dd className="m-0 text-base text-[#A1A1A6]">{w.then}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** 案例合作價：名額歸零後整塊不顯示 */
function CaseOffer() {
  return (
    <div id="case-offer" className="grid scroll-mt-28 gap-x-14 gap-y-8 rounded-[22px] border-2 border-brand-red bg-black p-7 md:p-9 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col items-start gap-4">
        <h3 className="m-0 text-xl font-black">案例合作價・{CASE_OFFER_LIMIT}</h3>
        <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[clamp(38px,4.4vw,54px)] font-black leading-none tracking-tight">{CASE_OFFER.price}</span>
          <span className="text-base text-[#A1A1A6]">
            未稅，原價 {CASE_OFFER.listPrice}
          </span>
        </p>
        <p className="m-0 max-w-[440px] text-base text-[#C7C7CC]">製作內容、交期與修正次數都和體驗方案相同。價差換的是你同意我們公開這個案例。</p>
        <Link href={CASE_HREF} className="mt-1 inline-flex min-h-[52px] items-center justify-center rounded-full bg-brand-red px-7 font-bold text-white transition-colors hover:bg-brand-red-hover">
          申請案例合作價
        </Link>
      </div>
      <dl className="m-0 flex flex-col">
        {CASE_TERMS.map((t) => (
          <div key={t.title} className="flex flex-col gap-0.5 border-t border-[#2B2827] py-3.5 first:border-t-0 first:pt-0 last:pb-0">
            <dt className="text-base font-bold">{t.title}</dt>
            <dd className="m-0 text-[15px] text-[#A1A1A6]">{t.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function PriceSection() {
  return (
    <section id="price" className="scroll-mt-20 border-t border-[#221F1E] bg-ui-card lg:scroll-mt-24">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-24 md:px-8">
        <SectionHead eyebrow="費用與內容" title="先做一頁看品質，有固定檔期再簽月訂" />
        {CASE_OFFER_ON && <CaseOffer />}
        <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-2">
          <OneTimeCardView card={PILOT} href={PILOT_HREF} />
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-3">
              <h3 className="m-0 text-xl font-black">你需要準備</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-base text-[#C7C7CC]">
                {YOU_PREPARE.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <CheckIcon size={15} className="mt-[6px] flex-none text-[#E47057]" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="m-0 text-xl font-black">體驗方案不包含</h3>
              <dl className="m-0 flex flex-col">
                {NOT_INCLUDED.map((n) => (
                  <div key={n.what} className="flex flex-col gap-0.5 border-t border-[#2B2827] py-3">
                    <dt className="text-base font-bold">{n.what}</dt>
                    <dd className="m-0 text-[15px] text-[#A1A1A6]">{n.instead}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#2B2827] pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="m-0 text-xl font-black">每檔都要做？月訂方案的活動頁配額</h3>
            <Link href="/#pricing" className="inline-flex min-h-11 items-center text-[15px] font-bold underline underline-offset-4 hover:no-underline">
              看完整方案內容
            </Link>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {LP_PLANS.map((p) => (
              <li key={p.key} className="grid items-center gap-x-6 gap-y-1 border-t border-[#2B2827] py-4 sm:grid-cols-[1.2fr_1fr_1.2fr_auto]">
                <span className="text-lg font-black">{p.name}</span>
                <span className="text-base">
                  {p.month}
                  <span className="text-sm text-[#A1A1A6]">／月</span>
                </span>
                <span className="text-base">
                  <b className="font-bold">活動頁 {p.value}</b>
                  {p.note && <span className="block text-sm text-[#A1A1A6]">{p.note}</span>}
                </span>
                <Link href={planHref(p.key)} className="mt-2 inline-flex min-h-11 items-center justify-center justify-self-start rounded-full border border-[#3E3A39] px-5 text-[15px] font-bold transition-colors hover:border-[#5C5654] sm:mt-0">
                  預約評估
                </Link>
              </li>
            ))}
          </ul>
          <p className="m-0 text-[13px] text-[#8E8E93]">月訂為季約制（3 個月起），另含官網內容更新、社群視覺與短影音配額。全部價格未稅。</p>
        </div>
      </div>
    </section>
  );
}

export function LandingPage() {
  return (
    <DarkShell>
      <SiteNav />
      <main>
        <Hero />
        <VsSection />
        <PartsSection />
        <ScheduleSection />
        <PriceSection />
        <FaqSection faqs={LANDING_FAQS} title="做活動頁之前，常被問到的事" />
        <section className="mx-auto max-w-[1240px] px-6 pb-24 md:px-8">
          <CtaBanner
            title={
              <>
                下一檔活動，
                <br />
                先從一頁開始。
              </>
            }
            body="填 5 題簡短評估，再用 15 分鐘線上會議確認檔期與內容。"
            cta={PILOT.cta}
            href={PILOT_HREF}
          />
        </section>
      </main>
      <SiteFooter />
    </DarkShell>
  );
}
