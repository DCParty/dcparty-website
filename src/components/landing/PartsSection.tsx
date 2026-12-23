"use client";

import { useState } from "react";
import { ACCENT_TEXT, FONT_EN } from "@/lib/site-config";
import { LpScreen, Phone, type LpPart } from "@/components/home/EnginesDemo";
import { INDUSTRIES } from "@/components/home/data";
import { SectionHead } from "@/components/site/ui";
import { PARTS } from "./data";

/** 活動頁的五個區塊：點左邊的說明，手機裡只凸顯對應的位置 */
export function PartsSection() {
  const [part, setPart] = useState<LpPart>("offer");
  const ind = INDUSTRIES.clinic;
  return (
    <section id="parts" className="scroll-mt-20 border-t border-[#221F1E] lg:scroll-mt-24">
      <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-8 px-6 py-24 md:px-8 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-8">
          <SectionHead eyebrow="頁面架構" title="一頁活動頁，由五個區塊組成" />
          <ol className="m-0 flex list-none flex-col p-0">
            {PARTS.map((p, i) => {
              const on = part === p.id;
              return (
                <li key={p.id} className="border-t border-[#2B2827] last:border-b">
                  <button type="button" aria-pressed={on} onClick={() => setPart(p.id)} className="grid w-full grid-cols-[36px_1fr] items-baseline gap-x-2 py-3.5 text-left lg:py-5">
                    <span className="text-[15px] font-bold" style={{ fontFamily: FONT_EN, color: on ? ACCENT_TEXT : "#8E8E93" }}>
                      {i + 1}
                    </span>
                    <span className={`text-lg font-black lg:text-xl ${on ? "text-white" : "text-[#C7C7CC]"}`}>{p.title}</span>
                    {/* 手機只展開選到的那一項，手機示意圖才不會被擠到畫面外；文字仍在 HTML 內 */}
                    <span className={`col-start-2 pt-1 text-[15px] lg:block ${on ? "text-[#C7C7CC]" : "hidden text-[#A1A1A6]"}`}>{p.body}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex flex-col items-center gap-3 lg:justify-center">
          <Phone>
            <LpScreen ind={ind} brand={ind.sample} done={false} focus={part} />
          </Phone>
          <span className="text-xs text-[#8E8E93]">示意畫面，示範用品牌</span>
        </div>
      </div>
    </section>
  );
}
