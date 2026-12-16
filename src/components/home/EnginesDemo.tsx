"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { ACCENT, ACCENT_TEXT } from "@/lib/site-config";
import { CheckIcon, SectionHead } from "@/components/site/ui";
import { INDUSTRIES, INDUSTRY_ORDER, type Industry } from "./data";

type IndustryKey = (typeof INDUSTRY_ORDER)[number];
type Fmt = "feed" | "story" | "car";

const FMTS: [Fmt, string][] = [
  ["feed", "動態貼文"],
  ["story", "限時動態"],
  ["car", "輪播"],
];

const pill = (on: boolean) =>
  on ? { background: ACCENT, color: "#FFFFFF", borderColor: ACCENT, fontWeight: 700 } : { background: "transparent", color: "#D8D8DC", borderColor: "#2E2E33", fontWeight: 500 };

/* ---------------- 手機畫面（Hero 也會用到） ---------------- */

export function AdVideoScreen({ ind, brand, hook }: { ind: Industry; brand: string; hook: number }) {
  const initial = Array.from(brand)[0];
  return (
    <div className="relative flex-1 overflow-hidden text-white" style={{ background: ind.deep }}>
      <div className="absolute inset-x-4 top-4 z-[2] flex gap-1">
        <span className="h-[3px] flex-1 overflow-hidden rounded-sm bg-white/30">
          <span key={hook} className="dc-bar block h-full bg-white" />
        </span>
        <span className="h-[3px] flex-1 rounded-sm bg-white/30" />
        <span className="h-[3px] flex-1 rounded-sm bg-white/30" />
      </div>
      <span className="absolute left-1/2 top-[52%] h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: ind.color }} />
      <span className="absolute left-1/2 top-[54%] h-[150px] w-[96px] -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-[22px_22px_10px_10px] shadow-[0_20px_40px_rgba(0,0,0,0.35)]" style={{ background: ind.light }} />
      <div key={`${hook}-${ind.label}`} className="dc-pop absolute inset-x-[18px] top-10 z-[2] flex flex-col gap-2">
        <span className="self-start rounded-md bg-black/45 px-2 py-[3px] text-[11px] font-bold tracking-[0.06em]">Hook {"ABC"[hook]} · 前 3 秒</span>
        <span className="text-[25px] font-black leading-[1.3] [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]">{ind.hooks[hook][1]}</span>
      </div>
      <div className="absolute inset-x-4 bottom-4 z-[2] flex flex-col gap-2.5">
        <span className="self-center rounded-md bg-black/60 px-2.5 py-1 text-xs">
          {ind.product}・{ind.offer}
        </span>
        <span className="flex items-center gap-2 text-[13px] font-bold">
          <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-white text-xs" style={{ color: ind.color }}>
            {initial}
          </span>
          {brand}
          <span className="text-[11px] font-medium opacity-80">贊助</span>
        </span>
        <span className="flex min-h-10 items-center justify-center rounded-[10px] text-sm font-bold" style={{ background: ind.color }}>
          {ind.cta}
        </span>
      </div>
    </div>
  );
}

function VisualScreen({ ind, brand, fmt, car }: { ind: Industry; brand: string; fmt: Fmt; car: number }) {
  const initial = Array.from(brand)[0];
  if (fmt === "story") {
    return (
      <div className="dc-pop relative flex flex-1 flex-col gap-3.5 overflow-hidden px-[18px] py-5 text-white" style={{ background: ind.color }}>
        <div className="flex gap-1">
          <span className="h-[3px] flex-1 rounded-sm bg-white" />
          <span className="h-[3px] flex-1 rounded-sm bg-white/35" />
        </div>
        <span className="flex items-center gap-2 text-[13px] font-bold">
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white text-xs" style={{ color: ind.color }}>
            {initial}
          </span>
          {brand}
        </span>
        <span className="mt-6 text-[30px] font-black leading-[1.25] [text-wrap:balance]">{ind.lpTitle}</span>
        <span className="self-start rounded-full bg-white px-3 py-1.5 text-[13px] font-bold" style={{ color: ind.color }}>
          {ind.offer}
        </span>
        <span className="absolute -right-[50px] bottom-[70px] h-[200px] w-[200px] rounded-full opacity-90" style={{ background: ind.light }} />
        <span className="relative mt-auto self-center rounded-full bg-white px-[22px] py-2.5 text-sm font-bold text-[#18181B]">向上滑動 · {ind.cta}</span>
      </div>
    );
  }
  const cards = [
    { k: "01", sub: "本月主打", t: ind.product, bg: ind.color, fg: "#FFFFFF" },
    { k: "02", sub: "為什麼選我們", t: ind.lpPoints[0], bg: ind.light, fg: ind.color },
    { k: "03", sub: ind.cta, t: ind.offer, bg: ind.deep, fg: "#FFFFFF" },
  ];
  return (
    <div className="dc-pop flex flex-1 flex-col bg-white">
      <div className="flex items-center gap-2 px-3.5 pb-2.5 pt-[34px]">
        <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full text-[13px] font-black text-white" style={{ background: ind.color }}>
          {initial}
        </span>
        <span className="flex flex-col leading-[1.3]">
          <span className="text-[13px] font-bold">{brand}</span>
          <span className="text-[11px] text-[#52525B]">贊助</span>
        </span>
      </div>
      {fmt === "feed" ? (
        <div className="relative flex aspect-square flex-col justify-between overflow-hidden p-5" style={{ background: ind.light }}>
          <span className="absolute -bottom-[30px] -right-[30px] h-[170px] w-[170px] rounded-full" style={{ background: ind.color }} />
          <span className="absolute bottom-[26px] right-[46px] h-[110px] w-[70px] -rotate-6 rounded-[16px_16px_6px_6px] bg-white" />
          <span className="relative text-xs font-bold tracking-[0.08em]" style={{ color: ind.color }}>
            {ind.product}
          </span>
          <span className="relative max-w-[150px] text-[26px] font-black leading-[1.25]" style={{ color: ind.color }}>
            {ind.offer}
          </span>
        </div>
      ) : (
        <>
          <div className="overflow-hidden pl-3.5">
            <div className="flex gap-2.5 transition-transform duration-[450ms] ease-out" style={{ transform: `translateX(calc(${-car} * (78% + 10px)))` }}>
              {cards.map((c) => (
                <div key={c.k} className="flex aspect-[4/5] w-[78%] flex-none flex-col justify-between rounded-[14px] p-[18px]" style={{ background: c.bg, color: c.fg }}>
                  <span className="text-[13px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {c.k}
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-xs opacity-85">{c.sub}</span>
                    <span className="text-[22px] font-black leading-[1.3]">{c.t}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-1.5 pt-2.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[7px] w-[7px] rounded-full" style={{ background: i === car ? ind.color : "#D4D4D8" }} />
            ))}
          </div>
        </>
      )}
      <div className="mx-3.5 mt-3 flex items-center justify-between rounded-[10px] bg-[#F4F4F5] px-3.5 py-3 text-[13px] font-bold">
        <span>{ind.cta}</span>
        <span style={{ color: ind.color }}>→</span>
      </div>
      <span className="px-3.5 pt-3 text-[13px] leading-normal text-[#3F3F46]">
        <b>{brand}</b> {ind.lpPoints[0]}・{ind.lpPoints[1]}
      </span>
    </div>
  );
}

export function LpScreen({ ind, brand, done, onBook, onReset }: { ind: Industry; brand: string; done: boolean; onBook?: () => void; onReset?: () => void }) {
  const initial = Array.from(brand)[0];
  if (done) {
    return (
      <div className="dc-pop flex flex-1 flex-col items-center gap-3.5 px-5 pb-6 pt-[90px] text-center">
        <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full" style={{ background: ind.light, color: ind.color }}>
          <CheckIcon size={36} />
        </span>
        <span className="text-[22px] font-black">{ind.done}</span>
        <span className="text-sm text-[#52525B]">{brand} 會透過 LINE 跟你確認細節</span>
        <span className="flex-1" />
        <button type="button" onClick={onReset} className="min-h-12 w-full rounded-xl border-2 bg-white text-[15px] font-bold" style={{ borderColor: ind.color, color: ind.color }}>
          再試一次
        </button>
      </div>
    );
  }
  return (
    <div className="dc-pop flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pb-2.5 pt-[30px]">
        <span className="flex items-center gap-2 text-[13px] font-bold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] text-white" style={{ background: ind.color }}>
            {initial}
          </span>
          {brand}
        </span>
        <span className="flex flex-col gap-[3px]" aria-hidden>
          <span className="h-0.5 w-4 bg-[#18181B]" />
          <span className="h-0.5 w-4 bg-[#18181B]" />
        </span>
      </div>
      <div className="relative mx-3 flex flex-col gap-2 overflow-hidden rounded-2xl p-4" style={{ background: ind.light }}>
        <span className="absolute -right-[26px] -top-[26px] h-[110px] w-[110px] rounded-full opacity-90" style={{ background: ind.color }} />
        <span className="relative self-start rounded-full bg-white px-[9px] py-[3px] text-[11px] font-bold" style={{ color: ind.color }}>
          {ind.offer}
        </span>
        <span className="relative max-w-[190px] text-[21px] font-black leading-[1.3]">{ind.lpTitle}</span>
      </div>
      <div className="flex flex-col gap-[5px] px-4 pt-3">
        {ind.lpPoints.map((p) => (
          <span key={p} className="flex items-center gap-2 text-[13px]">
            <span className="flex h-4 w-4 flex-none items-center justify-center rounded-full text-[10px] font-black" style={{ background: ind.light, color: ind.color }}>
              ✓
            </span>
            {p}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1.5 px-4 pt-3">
        <span className="flex h-9 items-center rounded-lg border border-[#D4D4D8] px-2.5 text-xs text-[#71717A]">姓名</span>
        <span className="flex h-9 items-center rounded-lg border border-[#D4D4D8] px-2.5 text-xs text-[#71717A]">手機號碼</span>
      </div>
      <div className="flex flex-col gap-1.5 px-4 pb-4 pt-2.5">
        {onBook ? (
          <button type="button" onClick={onBook} className="min-h-11 rounded-[10px] text-[15px] font-bold text-white" style={{ background: ind.color }}>
            {ind.cta}
          </button>
        ) : (
          <span className="flex min-h-11 items-center justify-center rounded-[10px] text-[15px] font-bold text-white" style={{ background: ind.color }}>
            {ind.cta}
          </span>
        )}
        <span className="flex min-h-9 items-center justify-center rounded-[10px] border border-[#D4D4D8] text-xs font-bold text-[#3F3F46]">或加入 LINE 官方帳號</span>
      </div>
    </div>
  );
}

export function Phone({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`h-[580px] w-[290px] flex-none rounded-[44px] border border-[#3A3A3F] bg-[#050505] p-[11px] shadow-[0_30px_70px_rgba(0,0,0,0.5)] ${className}`}>
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[34px] bg-white text-[#18181B]">{children}</div>
    </div>
  );
}

/* ---------------- 三大引擎區塊 ---------------- */

const ENGINES = [
  {
    n: "01",
    title: "AI 商業廣告影片",
    by: "by DC Films",
    desc: "在社群動態牆精準「抓住眼球」，依商業用途分為兩個規格。",
  },
  {
    n: "02",
    title: "高轉換廣告與社群視覺",
    by: "by DCParty",
    desc: "負責日常觸及與「再行銷說服」。",
    chips: ["靜態轉換廣告圖", "IG／FB 輪播圖", "限時動態素材", "促銷檔期主視覺延展"],
  },
  {
    n: "03",
    title: "高成交活動頁 Landing Page",
    by: "by DCParty",
    desc: "負責接住廣告流量並「完成預約或結帳」。",
    chips: ["單品銷售頁", "檔期活動頁", "預約表單／LINE 官方帳號導流串接", "行動裝置優先版型"],
  },
] as const;

export function EnginesSection() {
  const [brandInput, setBrandInput] = useState("");
  const [indKey, setIndKey] = useState<IndustryKey>("ecom");
  const [engine, setEngine] = useState(0);
  const [hook, setHook] = useState(0);
  const [fmt, setFmt] = useState<Fmt>("feed");
  const [car, setCar] = useState(0);
  const [lpDone, setLpDone] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const ind = INDUSTRIES[indKey];
  const brand = brandInput.trim() || ind.sample;

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const pickEngine = (i: number) => {
    if (timer.current) clearInterval(timer.current);
    setAutoplay(false);
    setEngine(i);
  };

  const playFunnel = () => {
    if (timer.current) clearInterval(timer.current);
    let n = 0;
    setEngine(0);
    setLpDone(false);
    setAutoplay(true);
    timer.current = setInterval(() => {
      n++;
      if (n > 2) {
        if (timer.current) clearInterval(timer.current);
        setAutoplay(false);
        return;
      }
      setEngine(n);
    }, 3800);
  };

  return (
    <section id="engines" className="scroll-mt-20 border-t border-[#1F1F23]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-9 px-6 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="三大核心引擎"
            title={
              <>
                從「吸睛」到「收單」，
                <br />
                完整包辦你的廣告轉換漏斗
              </>
            }
          />
          <button type="button" onClick={playFunnel} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#3A3A3F] px-5 text-[15px] font-bold transition hover:border-[#5A5A60]">
            <Play className="h-4 w-4" aria-hidden />
            {autoplay ? "漏斗播放中…" : "自動播放整個漏斗"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#26262A] bg-[#111113] px-5 py-4">
          <label htmlFor="demo-brand" className="text-sm text-[#A1A1A6]">
            換成你的品牌
          </label>
          <input
            id="demo-brand"
            type="text"
            maxLength={10}
            value={brandInput}
            placeholder={ind.sample}
            onChange={(e) => setBrandInput(e.target.value.slice(0, 10))}
            className="min-h-11 w-[180px] rounded-xl border border-[#2E2E33] bg-[#0B0B0C] px-3.5 text-[15px] text-[#F2F1EE] outline-none placeholder:text-[#5A5A60] focus:border-[#5A5A60]"
          />
          <span className="ml-2 text-sm text-[#A1A1A6]">產業</span>
          <div role="group" aria-label="示範產業" className="flex flex-wrap gap-2">
            {INDUSTRY_ORDER.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={indKey === k}
                onClick={() => {
                  setIndKey(k);
                  setLpDone(false);
                  setCar(0);
                }}
                className="min-h-11 rounded-full border px-4 text-sm transition"
                style={pill(indKey === k)}
              >
                {INDUSTRIES[k].label}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#8E8E93]">示範用品牌，非實際客戶</span>
        </div>

        <div className="flex flex-wrap items-stretch gap-6">
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
            {ENGINES.map((e, i) => {
              const on = engine === i;
              return (
                <button
                  key={e.n}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickEngine(i)}
                  className="flex w-full flex-col gap-2 rounded-[18px] border px-6 py-[22px] text-left transition-colors"
                  style={{ borderColor: on ? ACCENT : "#26262A", background: on ? "#17110F" : "#111113" }}
                >
                  <span className="flex flex-wrap items-baseline gap-3">
                    <span className="text-[15px] font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: on ? ACCENT_TEXT : "#8E8E93" }}>
                      {e.n}
                    </span>
                    <span className="text-[21px] font-black">{e.title}</span>
                    <span className="text-[13px] text-[#A1A1A6]">{e.by}</span>
                  </span>
                  <span className="text-[15px] text-[#C7C7CC]">{e.desc}</span>
                  {on && i === 0 && (
                    <span className="dc-pop flex flex-col gap-2 pt-1.5">
                      <span className="flex flex-col gap-1 rounded-[14px] border border-[#3A2622] bg-[#1C1512] px-4 py-3.5">
                        <span className="flex flex-wrap items-baseline gap-2">
                          <span className="text-base font-black">效能廣告短片</span>
                          <span className="text-xs text-[#A1A1A6]">Performance Ads · 15–30 秒直式投廣專用</span>
                        </span>
                        <span className="text-sm text-[#C7C7CC]">AI 情境生成結合產品實拍素材混剪，搭配前 3 秒多版本 Hook 變體、人聲配音與動態字卡，專攻點擊率（CTR）與快速測試。</span>
                      </span>
                      <span className="flex flex-col gap-1 rounded-[14px] border border-[#26262A] bg-[#151517] px-4 py-3.5">
                        <span className="flex flex-wrap items-baseline gap-2">
                          <span className="text-base font-black">品牌形象大片</span>
                          <span className="text-xs text-[#A1A1A6]">Hero Film · 30–60 秒電影級規格</span>
                        </span>
                        <span className="text-sm text-[#C7C7CC]">深度商業分鏡、角色與產品一致性控制、精細調色與專屬配樂，用於官網門面、新品首發與大型檔期曝光。</span>
                        <span className="text-xs" style={{ color: ACCENT_TEXT }}>
                          旗艦版內含；其他方案享月訂專屬加購價
                        </span>
                      </span>
                    </span>
                  )}
                  {on && "chips" in e && (
                    <span className="dc-pop flex flex-wrap gap-1.5 pt-1.5">
                      {e.chips.map((c) => (
                        <span key={c} className="rounded-full bg-[#241A17] px-3 py-[5px] text-[13px] text-[#E7E5E4]">
                          {c}
                        </span>
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-[22px] rounded-[20px] border border-[#26262A] bg-[#18181B] p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2" aria-hidden>
              {["吸睛", "說服", "收單"].map((label, i) => (
                <span key={label} className="flex items-center gap-2">
                  <span
                    className="inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-sm font-bold"
                    style={{ background: engine === i ? ACCENT : "#1F1F23", color: engine === i ? "#FFFFFF" : engine > i ? ACCENT_TEXT : "#8E8E93" }}
                  >
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif" }}>0{i + 1}</span>
                    {label}
                  </span>
                  {i < 2 && <span className="text-[#4A4A50]">→</span>}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-7">
              <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-3">
                {engine === 0 && (
                  <>
                    <span className="text-[13px] tracking-[0.08em] text-[#8E8E93]">效能廣告短片｜前 3 秒 Hook 變體，點選切換</span>
                    {ind.hooks.map((h, i) => (
                      <button
                        key={h[1]}
                        type="button"
                        aria-pressed={hook === i}
                        onClick={() => setHook(i)}
                        className="flex min-h-16 flex-col gap-0.5 rounded-[14px] border px-3.5 py-3 text-left"
                        style={{ borderColor: hook === i ? ACCENT : "#2E2E33", background: hook === i ? "#17110F" : "transparent" }}
                      >
                        <span className="text-xs font-bold" style={{ color: hook === i ? ACCENT_TEXT : "#8E8E93" }}>
                          Hook {"ABC"[i]} · {h[0]}
                        </span>
                        <span className="text-sm">{h[1]}</span>
                      </button>
                    ))}
                    <span className="text-[13px] text-[#A1A1A6]">同一支影片產出多個開頭，交給投手做 A/B 測試。</span>
                  </>
                )}
                {engine === 1 && (
                  <>
                    <span className="text-[13px] tracking-[0.08em] text-[#8E8E93]">素材格式</span>
                    <div role="group" aria-label="素材格式" className="flex flex-wrap gap-2">
                      {FMTS.map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={fmt === id}
                          onClick={() => {
                            setFmt(id);
                            setCar(0);
                          }}
                          className="min-h-11 rounded-full border px-4 text-sm"
                          style={pill(fmt === id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {fmt === "car" && (
                      <div className="flex items-center gap-2">
                        <button type="button" aria-label="上一張" onClick={() => setCar((c) => Math.max(0, c - 1))} className="h-11 w-11 rounded-full border border-[#3A3A3F] text-lg">
                          ‹
                        </button>
                        <button type="button" aria-label="下一張" onClick={() => setCar((c) => Math.min(2, c + 1))} className="h-11 w-11 rounded-full border border-[#3A3A3F] text-lg">
                          ›
                        </button>
                        <span className="text-[13px] text-[#A1A1A6]">第 {car + 1} / 3 張</span>
                      </div>
                    )}
                    <span className="text-[13px] text-[#A1A1A6]">同一套視覺語言延展成貼文、限動與輪播，再行銷時風格一致。</span>
                  </>
                )}
                {engine === 2 && (
                  <>
                    <span className="text-[13px] tracking-[0.08em] text-[#8E8E93]">試試看</span>
                    <span className="text-base">在手機裡按下「{ind.cta}」，走一次客人看到廣告後的下一步。</span>
                    <span className="text-[13px] text-[#A1A1A6]">活動頁接住廣告流量，直接串接預約表單或 LINE 官方帳號。</span>
                  </>
                )}
              </div>
              <Phone>
                {engine === 0 && <AdVideoScreen ind={ind} brand={brand} hook={hook} />}
                {engine === 1 && <VisualScreen ind={ind} brand={brand} fmt={fmt} car={car} />}
                {engine === 2 && <LpScreen ind={ind} brand={brand} done={lpDone} onBook={() => setLpDone(true)} onReset={() => setLpDone(false)} />}
              </Phone>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
