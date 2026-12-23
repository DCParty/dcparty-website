"use client";

import { useState } from "react";
import { ACCENT_TEXT } from "@/lib/site-config";
import { SectionHead } from "@/components/site/ui";

const DAY = 86_400_000;
const WEEK = "日一二三四五六";
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d: Date) => `${d.getMonth() + 1} 月 ${d.getDate()} 日（${WEEK[d.getDay()]}）`;

type Plan = { material: string; draft: string; launch: string; tight: boolean };

/** 由檔期開始日往回推：前 3 週素材定案（遇週末提前到週五），再加 7 個工作天交初版。未扣除國定假日 */
function planFrom(value: string): Plan | null {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || y < 2000 || !m || !d) return null;
  const launch = new Date(y, m - 1, d);
  let material = addDays(launch, -21);
  while (isWeekend(material)) material = addDays(material, -1);
  let draft = material;
  for (let left = 7; left > 0; ) {
    draft = addDays(draft, 1);
    if (!isWeekend(draft)) left--;
  }
  return { material: fmt(material), draft: fmt(draft), launch: fmt(launch), tight: material.getTime() < Date.now() - DAY };
}

export function ScheduleSection() {
  const [value, setValue] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);

  const steps = [
    { title: "素材定案", when: "檔期前 3 週", date: plan?.material, body: "活動內容、照片與 Logo 到齊，頁面架構確認。7 個工作天從這天開始算。" },
    { title: "初版交付", when: "素材定案後 7 個工作天內", date: plan?.draft, body: "文案、設計與表單都在初版裡，直接用手機看。" },
    { title: "修正與測試", when: "初版之後，到檔期前", date: undefined, body: "2 輪修正。上線前實際送出一次表單，確認 GA4 與 Meta Pixel 都有收到。" },
    { title: "檔期開始", when: "上線", date: plan?.launch, body: "主機代管與 SSL 含 3 個月。之後可續用、轉簽月訂，或直接下架。" },
  ];

  return (
    <section id="schedule" className="scroll-mt-20 border-t border-[#221F1E] lg:scroll-mt-24">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHead eyebrow="製作時程" title="填檔期日期，看最晚何時要動工" />
          <div className="flex flex-col gap-2">
            <label htmlFor="launch-date" className="text-sm text-[#A1A1A6]">
              檔期開始日
            </label>
            <input
              id="launch-date"
              type="date"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setPlan(planFrom(e.target.value));
              }}
              className="min-h-12 w-[210px] rounded-xl border border-[#46413F] bg-black px-3.5 text-base text-white [color-scheme:dark]"
            />
          </div>
        </div>

        <ol className="m-0 grid list-none gap-x-6 p-0 lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.title} className="relative flex flex-col gap-1.5 border-l-2 border-[#3E3A39] pb-8 pl-6 last:pb-0 lg:border-l-0 lg:border-t-2 lg:pb-0 lg:pl-0 lg:pt-6">
              <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-brand-red lg:-top-[7px] lg:left-0" />
              <h3 className="m-0 text-xl font-black">{s.title}</h3>
              <span className="text-[15px] font-bold" style={{ color: ACCENT_TEXT }}>
                {s.date ?? s.when}
              </span>
              <p className="m-0 max-w-[420px] text-[15px] text-[#A1A1A6]">{s.body}</p>
            </li>
          ))}
        </ol>

        <p className="m-0 text-[13px] text-[#8E8E93]" aria-live="polite">
          {plan?.tight ? (
            <span className="text-[15px] text-white">以這個檔期來看，素材已經要定案了，時間偏緊。先預約評估，我們會直接告訴你趕不趕得上。</span>
          ) : (
            "日期為建議時程，未扣除國定假日；實際排程於評估會議確認。"
          )}
        </p>
      </div>
    </section>
  );
}
