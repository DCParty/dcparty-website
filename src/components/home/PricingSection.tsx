"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ACCENT, ACCENT_TEXT, FONT_EN } from "@/lib/site-config";
import { CheckIcon, SectionHead } from "@/components/site/ui";
import { FINDER, ONE_TIME, ONE_TIME_HEAD, PLANS, PRICING_NOTES, PRICING_SUB, PROJECT_BANNER } from "./data";

type FinderKey = (typeof FINDER)[number]["key"];

const pill = (on: boolean) =>
  on ? { background: ACCENT, color: "#FFFFFF", borderColor: ACCENT, fontWeight: 700 } : { background: "transparent", color: "#D8D8DC", borderColor: "#34302F", fontWeight: 500 };

export function PricingSection() {
  const [billing, setBilling] = useState<"month" | "quarter">("month");
  // 預設落在推薦的 Scale：視覺 9–16 張、每月 1 頁活動頁、每月 2 支短影音
  const [answers, setAnswers] = useState<Record<FinderKey, number>>({ web: 0, visual: 2, lp: 2, video: 2 });

  const recIdx = Math.max(...FINDER.map((q) => q.opts[answers[q.key]][1]));
  const quarter = billing === "quarter";

  return (
    <section id="pricing" className="scroll-mt-20 border-y border-[#221F1E] bg-ui-card lg:scroll-mt-24">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="透明定價方案"
            title={
              <>
                不用分頭找網頁公司、設計師和小編，
                <br className="hidden md:block" />
                一個月費全部包辦。
              </>
            }
          >
            <p className="m-0 text-base text-[#A1A1A6]">{PRICING_SUB}</p>
          </SectionHead>
          <div role="group" aria-label="價格顯示方式" className="flex gap-1 rounded-full border border-[#34302F] p-1">
            {(
              [
                ["month", "月費"],
                ["quarter", "季約總額"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={billing === id} onClick={() => setBilling(id)} className="min-h-10 rounded-full border px-4 text-sm" style={pill(billing === id)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5 rounded-[20px] border border-[#2B2827] bg-brand-black p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-lg font-black">不確定選哪個？依每月需求配對</span>
            <span className="text-[13px] text-[#8E8E93]">只依公開配額比對，實際排程於評估會議確認</span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
            {FINDER.map((q) => (
              <div key={q.key} role="group" aria-label={q.label} className="flex flex-col gap-2.5">
                <span className="text-sm text-[#A1A1A6]">{q.label}</span>
                <div className="flex flex-wrap gap-2">
                  {q.opts.map(([label], i) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={answers[q.key] === i}
                      onClick={() => setAnswers((a) => ({ ...a, [q.key]: i }))}
                      className="min-h-10 rounded-full border px-3.5 text-sm"
                      style={pill(answers[q.key] === i)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-[#2B2827] pt-4" aria-live="polite">
            <span className="text-sm text-[#A1A1A6]">建議方案</span>
            <span className="text-[22px] font-black" style={{ color: ACCENT_TEXT }}>
              {PLANS[recIdx].name}
            </span>
            <span className="text-sm text-[#C7C7CC]">依你的需求量，這個方案的每月配額即可涵蓋。</span>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p, i) => {
            const match = recIdx === i;
            const hi = match || p.recommended;
            return (
              <div
                key={p.key}
                className="relative flex flex-col gap-6 rounded-[22px] p-6"
                style={{ border: `${hi ? 2 : 1}px solid ${hi ? ACCENT : "#2B2827"}`, background: p.recommended ? "#141211" : "#000000" }}
              >
                {p.recommended && <span className="absolute -top-3.5 left-7 rounded-full bg-brand-red px-3 py-1 text-xs font-bold text-white">推薦</span>}
                {match && (
                  <span className="dc-pop absolute -top-3.5 right-6 inline-flex items-center gap-1.5 rounded-full border border-[#5A2A22] bg-[#2A1512] px-2.5 py-1 text-xs font-bold" style={{ color: ACCENT_TEXT }}>
                    <CheckIcon size={12} />
                    符合你的需求
                  </span>
                )}
                <div className="flex flex-col gap-1.5 pt-1">
                  <h3 className="m-0 text-[22px] font-black">{p.name}</h3>
                  <span className="text-sm text-[#A1A1A6]">{p.fit}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-[40px] font-bold leading-none xl:text-[32px]" style={{ fontFamily: FONT_EN }}>
                      {quarter ? p.quarter : p.month}
                    </span>
                    <span className="text-[15px] text-[#A1A1A6]">{quarter ? "/ 季" : "/ 月"}</span>
                  </span>
                  <span className="text-sm text-[#8E8E93]">{quarter ? "季約 3 個月總額・未稅" : "季約制（3 個月起）・未稅"}</span>
                </div>
                <div className="flex flex-col">
                  {p.rows.map((r) => (
                    <div key={r.label} className="flex flex-col gap-0.5 border-t border-[#252221] py-3">
                      <span className="text-xs text-[#8E8E93]">{r.label}</span>
                      <span className={`text-[15px] font-bold ${r.none ? "text-[#8E8E93]" : ""}`}>{r.value}</span>
                      {r.note && <span className="text-[13px] text-[#A1A1A6]">{r.note}</span>}
                    </div>
                  ))}
                </div>
                <Link
                  href={`/assess?plan=${p.key}`}
                  className={`mt-auto flex min-h-[52px] items-center justify-center rounded-full font-bold transition-colors ${
                    p.recommended ? "bg-brand-red text-white hover:bg-brand-red-hover" : "border border-[#3E3A39] text-white hover:border-[#5C5654]"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5 px-1 text-[13px] leading-[1.7] text-[#8E8E93]">
          {PRICING_NOTES.map((n) => (
            <p key={n} className="m-0">
              {n}
            </p>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <h3 className="m-0 text-[clamp(20px,2vw,24px)] font-black">{ONE_TIME_HEAD}</h3>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {ONE_TIME.map((c) => (
              <div key={c.key} className="flex flex-col gap-5 rounded-[22px] bg-brand-gray p-7">
                <div className="flex flex-col gap-2">
                  <span className={`self-start rounded-full px-2.5 py-1 text-[12px] font-bold text-white ${c.primary ? "bg-brand-red" : "bg-black/35"}`}>{c.badge}</span>
                  <span className="text-xl font-black">{c.name}</span>
                  <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="text-[24px] font-black tracking-tight">{c.price}</span>
                    {c.priceNote && <span className="text-[13px] text-[#E7E5E4]">{c.priceNote}</span>}
                  </span>
                  <p className="m-0 text-[15px] text-[#E7E5E4]">{c.lead}</p>
                </div>
                <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-[1.65] text-white">
                  {c.items.map((it) => (
                    <li key={it.text} className="flex gap-2.5">
                      <CheckIcon size={15} className="mt-[5px] flex-none text-white" />
                      <span>
                        {it.title && <b className="font-bold">{it.title}：</b>}
                        {it.text}
                      </span>
                    </li>
                  ))}
                </ul>
                {c.note && <p className="m-0 text-[13px] leading-[1.7] text-[#E7E5E4]">{c.note}</p>}
                <Link
                  href={c.href}
                  className={`mt-auto flex min-h-[52px] items-center justify-center rounded-full font-bold transition-colors ${
                    c.primary ? "bg-brand-red text-white hover:bg-brand-red-hover" : "bg-white text-black hover:bg-[#E7E5E4]"
                  }`}
                >
                  {c.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] border border-[#2B2827] bg-brand-black p-6 md:p-7">
          <h3 className="m-0 text-lg font-black">{PROJECT_BANNER.title}</h3>
          <div className="flex flex-col divide-y divide-[#252221]">
            {PROJECT_BANNER.rows.map((r) => (
              <div key={r.label} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
                <p className="m-0 text-[15px] text-[#C7C7CC]">
                  <b className="font-bold text-white">{r.label}：</b>
                  {r.text}
                </p>
                {r.external ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#3E3A39] px-5 text-[15px] font-bold text-white transition-colors hover:border-[#5C5654]">
                    {r.cta}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                    <span className="sr-only">（另開新分頁）</span>
                  </a>
                ) : (
                  <Link href={r.href} className="inline-flex min-h-11 items-center rounded-full border border-[#3E3A39] px-5 text-[15px] font-bold text-white transition-colors hover:border-[#5C5654]">
                    {r.cta}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
