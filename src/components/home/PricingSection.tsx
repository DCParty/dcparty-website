"use client";

import { useState } from "react";
import Link from "next/link";
import { ACCENT, ACCENT_TEXT } from "@/lib/site-config";
import { CheckIcon, SectionHead } from "@/components/site/ui";
import { FINDER, PLANS, SWAP_NOTE, UNIT_NOTE } from "./data";

type FinderKey = (typeof FINDER)[number]["key"];

const pill = (on: boolean) =>
  on ? { background: ACCENT, color: "#0B0B0C", borderColor: ACCENT, fontWeight: 700 } : { background: "transparent", color: "#D8D8DC", borderColor: "#2E2E33", fontWeight: 500 };

export function PricingSection() {
  const [billing, setBilling] = useState<"month" | "quarter">("month");
  const [answers, setAnswers] = useState<Record<FinderKey, number>>({ video: 1, visual: 1, lp: 1, hero: 0 });

  const recIdx = Math.max(...FINDER.map((q) => q.opts[answers[q.key]][1]));
  let recNote = "依你的素材量，這個方案的每月配額即可涵蓋。";
  if (answers.hero === 2) recNote = "每月需要形象大片時，旗艦版已內含 1 支／月；若以 Scale 加購計算約 NT$84,800 – 109,800／月。";
  else if (answers.hero === 1) recNote = "形象大片可依檔期加購，月訂專屬價 NT$35,000 – 60,000／支。";

  const quarter = billing === "quarter";

  return (
    <section id="pricing" className="scroll-mt-20 border-y border-[#1F1F23] bg-[#131315]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="透明定價方案"
            title={
              <>
                省去招募與管理跨職能團隊的成本，
                <br className="hidden md:block" />
                直接導入月度轉換產線。
              </>
            }
          >
            <p className="m-0 text-base text-[#A1A1A6]">
              同時聘請影像、視覺設計與網頁人員，每月人事與管理成本動輒 15 萬起跳；找傳統拍片公司單支報價高昂且交期冗長。選擇符合你目前廣告規模的月度產線，所有方案皆採季約制（3 個月起）。
            </p>
          </SectionHead>
          <div role="group" aria-label="價格顯示方式" className="flex gap-1 rounded-full border border-[#2E2E33] p-1">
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

        <div className="flex flex-col gap-5 rounded-[20px] border border-[#26262A] bg-[#0F0F11] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-lg font-black">不確定選哪個？依每月素材需求配對</span>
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
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-[#26262A] pt-4" aria-live="polite">
            <span className="text-sm text-[#A1A1A6]">建議方案</span>
            <span className="text-[22px] font-black" style={{ color: ACCENT_TEXT }}>
              {PLANS[recIdx].name}
            </span>
            <span className="text-sm text-[#C7C7CC]">{recNote}</span>
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
          {PLANS.map((p, i) => {
            const match = recIdx === i;
            return (
              <div
                key={p.key}
                className="relative flex flex-col gap-6 rounded-[22px] p-7"
                style={{ border: `${match ? 2 : 1}px solid ${match ? ACCENT : p.recommended ? "#5A2A22" : "#26262A"}`, background: p.recommended ? "#1A1210" : "#111113" }}
              >
                {p.recommended && (
                  <span className="absolute -top-3.5 left-7 rounded-full px-3 py-1 text-xs font-bold text-[#0B0B0C]" style={{ background: ACCENT }}>
                    推薦
                  </span>
                )}
                {match && (
                  <span className="dc-pop absolute right-6 top-[30px] inline-flex items-center gap-1.5 rounded-full bg-[#2A1512] px-2.5 py-1 text-[13px] font-bold" style={{ color: ACCENT_TEXT }}>
                    <CheckIcon size={13} />
                    符合你的需求
                  </span>
                )}
                <div className="flex flex-col gap-1.5 pr-[132px]">
                  <h3 className="m-0 text-[22px] font-black">{p.name}</h3>
                  <span className="text-sm text-[#A1A1A6]">{p.fit}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-[44px] font-bold leading-none" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {quarter ? p.quarter : p.month}
                    </span>
                    <span className="text-[15px] text-[#A1A1A6]">{quarter ? "/ 季" : "/ 月"}</span>
                  </span>
                  <span className="text-sm text-[#8E8E93]">{quarter ? "季約 3 個月總額" : "季約制（3 個月起）"}</span>
                </div>
                <div className="flex flex-col">
                  {p.rows.map((r) => (
                    <div key={r.label} className="flex flex-col gap-0.5 border-t border-[#222226] py-3">
                      <span className="text-xs text-[#8E8E93]">{r.label}</span>
                      <span className="text-[15px] font-bold">{r.value}</span>
                      {r.note && <span className="text-[13px] text-[#A1A1A6]">{r.note}</span>}
                    </div>
                  ))}
                </div>
                <Link
                  href={`/assess?plan=${p.key}`}
                  className="mt-auto flex min-h-[52px] items-center justify-center rounded-full font-bold transition hover:opacity-90"
                  style={p.recommended ? { background: ACCENT, color: "#0B0B0C" } : { border: "1px solid #3A3A3F", color: "#F2F1EE" }}
                >
                  {p.cta}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3.5 rounded-[20px] border border-dashed border-[#3A3A3F] px-6 py-6">
          <span className="text-lg font-black">需要大檔期「電影級品牌形象大片」或獨立客製開發？</span>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-x-7 gap-y-3.5 text-[15px] text-[#C7C7CC]">
            <p className="m-0">
              <span className="block font-bold text-[#F2F1EE]">月訂客戶專屬加購</span>
              雙 11、週年慶或新品首發需要 30–60 秒形象大片（Hero Film），Growth 與 Scale 客戶可享專屬加購價 NT$35,000 – 60,000／支（依複雜度報價）。
            </p>
            <p className="m-0">
              <span className="block font-bold text-[#F2F1EE]">獨立專案開發</span>
              完整品牌官網重建、客製化 Web App、軟體開發或音樂製作，請透過獨立專案窗口另行報價。{" "}
              <Link href="/assess?type=project" className="font-bold underline underline-offset-4" style={{ color: ACCENT_TEXT }}>
                預約獨立專案諮詢 →
              </Link>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 px-1 text-[13px] leading-[1.7] text-[#8E8E93]">
          <p className="m-0">
            <b className="font-bold text-[#C7C7CC]">交付單位說明：</b>
            {UNIT_NOTE}
          </p>
          <p className="m-0">
            <b className="font-bold text-[#C7C7CC]">旗艦版形象大片彈性兌換：</b>
            {SWAP_NOTE}
          </p>
        </div>
      </div>
    </section>
  );
}
