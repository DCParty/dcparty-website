"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { ACCENT } from "@/lib/site-config";
import { LpScreen, Phone } from "@/components/home/EnginesDemo";
import { INDUSTRIES, INDUSTRY_ORDER, type Industry } from "@/components/home/data";

type IndustryKey = (typeof INDUSTRY_ORDER)[number];
type Dest = "home" | "lp";

const pill = (on: boolean) =>
  on ? { background: ACCENT, color: "#FFFFFF", borderColor: ACCENT, fontWeight: 700 } : { background: "transparent", color: "#D8D8DC", borderColor: "#34302F", fontWeight: 500 };

const HOME_MENU = ["最新消息", "關於我們", "服務與產品", "常見問題", "聯絡我們"];

/** 一般官網首頁的示意：資訊都在，但看不到廣告講的那件事 */
function HomeScreen({ ind }: { ind: Industry }) {
  return (
    <div className="dc-pop flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pb-2.5 pt-[30px]">
        <span className="flex items-center gap-2 text-[13px] font-bold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] text-white" style={{ background: ind.color }}>
            {Array.from(ind.sample)[0]}
          </span>
          {ind.sample}
        </span>
        <span className="flex flex-col gap-[3px]" aria-hidden>
          <span className="h-0.5 w-4 bg-[#141211]" />
          <span className="h-0.5 w-4 bg-[#141211]" />
        </span>
      </div>
      <div className="mx-3 flex h-[210px] flex-col justify-end gap-1.5 rounded-2xl p-4 text-white" style={{ background: ind.deep }}>
        <span className="text-[21px] font-black leading-[1.3]">歡迎來到{ind.sample}</span>
        <span className="text-[13px] opacity-80">用心做好每一個細節</span>
      </div>
      <div className="flex flex-col px-4 pt-2">
        {HOME_MENU.map((m) => (
          <span key={m} className="flex items-center justify-between border-b border-[#E4E4E7] py-[11px] text-[14px] last:border-b-0">
            {m}
            <span className="text-[#71717A]" aria-hidden>
              ›
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** 首屏示範：同一則廣告，點進去是官網首頁還是活動頁 */
export function ClickDemo() {
  const [key, setKey] = useState<IndustryKey>("ecom");
  const [dest, setDest] = useState<Dest>("lp");
  const [done, setDone] = useState(false);
  const ind = INDUSTRIES[key];

  const pickDest = (d: Dest) => {
    setDest(d);
    setDone(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="text-sm text-[#A1A1A6]">點了廣告，看到的是</span>
        <div role="group" aria-label="點了廣告後看到的頁面" className="flex gap-1 rounded-full border border-[#34302F] p-1">
          {(
            [
              ["home", "官網首頁"],
              ["lp", "活動頁"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={dest === id} onClick={() => pickDest(id)} className="min-h-10 rounded-full border px-4 text-sm" style={dest === id ? pill(true) : { ...pill(false), borderColor: "transparent" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between sm:gap-3">
        {/* 廣告：手機橫排、桌機直排 */}
        <div className="flex w-full max-w-[290px] flex-none items-stretch overflow-hidden rounded-2xl bg-white text-[#141211] sm:w-[212px] sm:flex-col">
          <span className="hidden items-center gap-2 px-3 py-2.5 sm:flex">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-black text-white" style={{ background: ind.color }}>
              {Array.from(ind.sample)[0]}
            </span>
            <span className="flex flex-col leading-[1.3]">
              <span className="text-[13px] font-bold">{ind.sample}</span>
              <span className="text-[11px] text-[#52525B]">贊助</span>
            </span>
          </span>
          <span key={ind.label} className="dc-pop relative flex w-[150px] flex-none flex-col justify-center gap-1.5 overflow-hidden p-3.5 sm:h-[190px] sm:w-auto sm:justify-start sm:p-4" style={{ background: ind.light, color: ind.color }}>
            <span className="absolute -right-9 -top-9 h-[72px] w-[72px] rounded-full opacity-90 sm:-bottom-8 sm:-right-8 sm:top-auto sm:h-[130px] sm:w-[130px]" style={{ background: ind.color }} />
            <span className="relative text-xs font-bold">{ind.product}</span>
            <span className="relative max-w-[130px] text-[17px] font-black leading-[1.3] sm:text-[22px]">
              {/* 在第一個空格斷行，避免「限時」被拆成兩行 */}
              {ind.offer.split(/ (.+)/).filter(Boolean).map((s) => (
                <span key={s} className="block">
                  {s}
                </span>
              ))}
            </span>
          </span>
          <span className="flex flex-1 flex-col justify-center gap-1 px-3.5 py-3 text-[13px] sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] text-[#52525B] sm:hidden">{ind.sample}・贊助</span>
            <b>{ind.cta}</b>
            <span aria-hidden style={{ color: ind.color }}>
              →
            </span>
          </span>
        </div>
        <ArrowRight className="hidden h-6 w-6 flex-none text-[#8E8E93] sm:block" aria-hidden />
        <ArrowDown className="h-6 w-6 flex-none text-[#8E8E93] sm:hidden" aria-hidden />
        <Phone>
          {dest === "home" ? <HomeScreen key={key} ind={ind} /> : <LpScreen key={key} ind={ind} brand={ind.sample} done={done} onBook={() => setDone(true)} onReset={() => setDone(false)} />}
        </Phone>
      </div>

      <p className="m-0 min-h-[3.2em] text-[15px] text-[#C7C7CC]" aria-live="polite">
        {dest === "home" ? (
          <>
            廣告講的「<b className="font-bold text-white">{ind.offer}</b>」不在這個畫面上，客人得自己打開選單找。
          </>
        ) : (
          <>
            「<b className="font-bold text-white">{ind.offer}</b>」就在最上面，看完重點，直接按「{ind.cta}」。
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#221F1E] pt-4">
        <div role="group" aria-label="示範產業" className="flex flex-wrap gap-2">
          {INDUSTRY_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={key === k}
              onClick={() => {
                setKey(k);
                setDone(false);
              }}
              className="min-h-10 rounded-full border px-3.5 text-sm"
              style={pill(key === k)}
            >
              {INDUSTRIES[k].label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#8E8E93]">示範用品牌，非實際客戶</span>
      </div>
    </div>
  );
}
