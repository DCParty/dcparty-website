"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ACCENT } from "@/lib/site-config";
import { AnchorAlias, SectionHead } from "@/components/site/ui";
import type { WorkItem } from "@/lib/types";

type Media = { tab: string; src: string; kind: "image" | "video"; ratio: string };

const isVideo = (src: string) => /\.(mp4|webm|mov)(\?|$)/i.test(src);

function mediaOf(w: WorkItem): Media[] {
  // 順序＝服務主次：網站 → 視覺 → 短影音
  const list: Media[] = [];
  if (w.image) list.push({ tab: "網站畫面", src: w.image, kind: "image", ratio: "16 / 10" });
  if (w.adVisual) list.push({ tab: "廣告視覺", src: w.adVisual, kind: isVideo(w.adVisual) ? "video" : "image", ratio: "1 / 1" });
  if (w.adSample) list.push({ tab: "社群短影音", src: w.adSample, kind: isVideo(w.adSample) ? "video" : "image", ratio: "9 / 16" });
  return list;
}

function hostOf(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** 案例卡片（首頁、活動頁服務頁共用） */
export function CaseCard({ work, featured }: { work: WorkItem; featured: boolean }) {
  const media = mediaOf(work);
  const [tab, setTab] = useState(0);
  const cur = media[Math.min(tab, media.length - 1)];
  const demo = work.caseType === "概念示範 Demo";
  const industry = work.industry || work.category;
  const host = hostOf(work.url);

  return (
    <article className="flex flex-col gap-4 rounded-[22px] border bg-[#0E0E0E] p-5" style={{ borderColor: featured ? "#5A2A22" : "#2B2827" }}>
      {media.length > 1 && (
        <div role="group" aria-label={`${work.title}：切換檢視`} className="flex gap-1 rounded-full border border-[#2B2827] bg-[#000000] p-1">
          {media.map((m, i) => (
            <button
              key={m.tab}
              type="button"
              aria-pressed={tab === i}
              onClick={() => setTab(i)}
              className="min-h-10 flex-1 rounded-full px-2 text-[13px] transition"
              style={tab === i ? { background: ACCENT, color: "#FFFFFF", fontWeight: 700 } : { color: "#D8D8DC" }}
            >
              {m.tab}
            </button>
          ))}
        </div>
      )}
      {/* 4:3 舞台：網站截圖放進瀏覽器框、以首屏（頂部）對齊、不左右裁切；直式樣片與方形視覺置中、保留原比例 */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#2B2827] bg-[#141211]">
        {cur ? (
          cur.ratio === "16 / 10" ? (
            <div className="flex h-full flex-col bg-[#0E0E0E]">
              <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-[#2B2827] px-3" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-[#3E3A39]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3E3A39]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#3E3A39]" />
                {host && <span className="ml-2 truncate rounded-full bg-[#1C1A19] px-2.5 py-0.5 text-[11px] text-[#8E8E93]">{host}</span>}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={cur.src} src={cur.src} alt={`${work.title} ${cur.tab}`} loading="lazy" referrerPolicy="no-referrer" className="min-h-0 w-full flex-1 object-cover object-top" />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center p-4">
              {cur.kind === "video" ? (
                <video key={cur.src} src={cur.src} muted loop autoPlay playsInline className="h-full max-w-full rounded-xl object-cover" style={{ aspectRatio: cur.ratio }} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={cur.src} src={cur.src} alt={`${work.title} ${cur.tab}`} loading="lazy" referrerPolicy="no-referrer" className="h-full max-w-full rounded-xl object-cover" style={{ aspectRatio: cur.ratio }} />
              )}
            </div>
          )
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-sm text-[#8E8E93]">{work.title}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {industry && <span className="rounded-full border border-[#3E3A39] px-3 py-1 text-[13px] text-[#D8D8DC]">{industry}</span>}
        <span
          className="rounded-full px-3 py-1 text-[13px] font-bold"
          style={demo ? { border: "1px dashed #B8862F", color: "#E3B25A" } : { border: "1px solid #24503A", background: "#11261B", color: "#6FD19B" }}
        >
          {demo ? "概念示範 Demo" : "真實專案"}
        </span>
      </div>
      <h3 className="m-0 text-[22px] font-black">{work.title}</h3>
      <div className="flex flex-col gap-2 text-[15px] leading-[1.7] text-[#C7C7CC]">
        {work.deliverables ? (
          <p className="m-0">
            <b className="mr-2.5 inline-block font-bold text-[#FFFFFF]">交付套組</b>
            {work.deliverables}
          </p>
        ) : (
          work.description && (
            <p className="m-0">
              <b className="mr-2.5 inline-block font-bold text-[#FFFFFF]">專案內容</b>
              {work.description}
            </p>
          )
        )}
        {work.highlight && (
          <p className="m-0">
            <b className="mr-2.5 inline-block font-bold text-[#FFFFFF]">交付亮點</b>
            {work.highlight}
          </p>
        )}
      </div>
      {work.id.startsWith("default-") ? (
        work.url && (
          <a href={work.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-bold text-[#FFFFFF] hover:opacity-80">
            看網站
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        )
      ) : (
        <Link href={`/works/${work.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-bold text-[#FFFFFF] hover:opacity-80">
          看完整案例
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </article>
  );
}

export function CasesSection({ works }: { works: WorkItem[] }) {
  if (!works.length) return null;
  return (
    <section id="work" className="scroll-mt-20 border-t border-[#221F1E] lg:scroll-mt-24">
      <AnchorAlias id="cases" />
      <div className="mx-auto flex max-w-[1240px] flex-col gap-9 px-6 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <SectionHead eyebrow="整合型實戰案例" title="一個品牌，從官網到每月素材。" />
          <p className="m-0 max-w-[400px] text-[15px] text-[#A1A1A6]">每張卡片標示產業與專案性質（真實專案／概念示範 Demo）；有多種交付物的案例，可點選上方切換檢視。</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
          {works.map((w, i) => (
            <CaseCard key={w.id} work={w} featured={i === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
