import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ACCENT, FONT_EN_TC, FONT_EN } from "@/lib/site-config";
import { CheckIcon, SectionHead } from "@/components/site/ui";
import type { PartnerLogo } from "@/lib/types";
import { AdVideoScreen, LpScreen, Phone } from "./EnginesDemo";
import { COMPARE_HEAD, COMPARE_NOTE, COMPARE_ROWS, INDUSTRIES, METRICS, PROCESS } from "./data";

export function Hero() {
  const ind = INDUSTRIES.ecom;
  return (
    <section id="top" className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 px-6 pb-20 pt-36 md:px-8">
      <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-7">
        <p className="m-0 flex items-center gap-2.5 text-sm tracking-[0.12em] text-[#A1A1A6]">
          <span className="h-px w-6" style={{ background: ACCENT }} aria-hidden />
          DCPARTY × DC FILMS — 品牌專屬 AI 成長創意團隊
        </p>
        <h1 className="m-0 text-[clamp(36px,4.6vw,64px)] font-black leading-[1.18] tracking-[-0.02em]">
          不用自建三人團隊，
          <br />
          用單一月費，
          <br />
          直接啟動專屬你的
          <br />
          {/* 兩段 inline-block：放得下就同一行，放不下只在「與」之後斷行，避免「線」」。」單獨落到下一行 */}
          <span style={{ color: ACCENT }}>
            <span className="inline-block">「AI 廣告與</span>
            <span className="inline-block">
              轉換產線」<span className="text-[#F2F1EE]">。</span>
            </span>
          </span>
        </h1>
        <p className="m-0 max-w-[560px] text-lg text-[#C7C7CC]">整合 AI 廣告影片、轉換視覺設計與高成交活動頁。告別素材疲乏與漫長外包報價，每月固定節奏交付，讓你的廣告預算花在刀口上。</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/assess" className="group inline-flex min-h-14 items-center gap-2.5 rounded-full px-7 text-base font-bold text-white transition hover:opacity-90" style={{ background: ACCENT }}>
            預約 15 分鐘免費評估
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <a href="#cases" className="inline-flex min-h-14 items-center rounded-full border border-[#2E2E33] px-6 text-base transition hover:border-[#3A3A40]">
            查看完整整合案例 →
          </a>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#A1A1A6]">
          {["季約制專屬產線", "每月固定配額交付", "服務涵蓋電商、美業、診所與空間品牌"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <CheckIcon size={14} className="text-[#E47057]" />
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="relative hidden min-w-0 flex-[1_1_440px] justify-center md:flex" aria-hidden>
        <div className="relative h-[600px] w-[460px]">
          <Phone className="absolute left-0 top-0">
            <AdVideoScreen ind={ind} brand={ind.sample} hook={0} />
          </Phone>
          <div className="absolute right-0 top-[110px] origin-top-right scale-[0.8]">
            <Phone>
              <LpScreen ind={ind} brand={ind.sample} done={false} />
            </Phone>
          </div>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-[#8E8E93]">示意畫面：廣告短片 → 活動頁</span>
        </div>
      </div>
    </section>
  );
}

export function TrustSection({ logos }: { logos: PartnerLogo[] }) {
  return (
    <section className="border-t border-[#1F1F23]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-16 md:px-8">
        <h2 className="m-0 text-center text-lg font-bold text-[#C7C7CC]">為重視轉換與品牌質感的商業團隊打造</h2>
        {logos.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {logos.map((l) =>
              l.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={l.id} src={l.logo} alt={l.name} loading="lazy" referrerPolicy="no-referrer" className="h-9 w-auto max-w-[160px] object-contain opacity-80 grayscale" />
              ) : (
                <span key={l.id} className="text-lg font-medium text-[#A1A1A6]">
                  {l.name}
                </span>
              ),
            )}
          </div>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-5">
          {METRICS.map((m) => (
            <div key={m.num} className="flex flex-col gap-2 rounded-[18px] border border-[#26262A] bg-[#111113] p-6">
              <span className={`font-black leading-none ${m.unit ? "text-[48px]" : "text-[40px]"}`} style={{ fontFamily: m.unit ? FONT_EN_TC : undefined }}>
                {m.num}
                {m.unit && <span className="text-xl font-bold">{m.unit}</span>}
              </span>
              <span className="text-[15px] text-[#A1A1A6]">{m.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompareSection() {
  return (
    <section id="compare" className="scroll-mt-20 border-t border-[#1F1F23]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6 py-24 md:px-8">
        <SectionHead
          eyebrow="成本對比"
          title={
            <>
              為什麼高成長品牌不再只靠
              <br className="hidden md:block" />
              「自建團隊」或「傳統拍片外包」？
            </>
          }
        />
        <div className="overflow-x-auto rounded-[20px] border border-[#26262A]">
          <table className="w-full min-w-[880px] border-collapse text-left text-[15px]">
            <thead>
              <tr className="bg-[#131315]">
                {COMPARE_HEAD.map((h, i) => (
                  <th key={h} scope="col" className={`px-6 py-[18px] text-sm font-bold ${i === 3 ? "" : "text-[#A1A1A6]"}`} style={i === 3 ? { color: "#E47057", background: "#1A1210" } : undefined}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row[0]} className="border-t border-[#1F1F23]">
                  <th scope="row" className="px-6 py-5 font-bold">
                    {row[0]}
                  </th>
                  <td className="px-6 py-5 text-[#A1A1A6]">{row[1]}</td>
                  <td className="px-6 py-5 text-[#A1A1A6]">{row[2]}</td>
                  <td className="bg-[#1A1210] px-6 py-5 font-medium">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-xs text-[#8E8E93]">{COMPARE_NOTE}</p>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section id="process" className="scroll-mt-20 border-t border-[#1F1F23]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-24 md:px-8">
        <SectionHead eyebrow="月度 4 週標準化產線" title="不用每天在 LINE 追進度，我們主導每個月的產出節奏" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {PROCESS.map((p) => (
            <div key={p.week} className="flex flex-col gap-3 rounded-[18px] border border-[#26262A] bg-[#111113] p-6">
              <span className="text-[13px] font-bold tracking-[0.08em] text-[#E47057]" style={{ fontFamily: FONT_EN }}>
                {p.week}
              </span>
              <h3 className="m-0 text-xl font-black">{p.title}</h3>
              {"split" in p ? (
                <div className="flex flex-col gap-2.5">
                  {p.split.map((s) => (
                    <p key={s.who} className="m-0 text-[15px] text-[#A1A1A6]">
                      <span className="mb-0.5 block text-sm font-bold text-[#F2F1EE]">{s.who}</span>
                      {s.body}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-[15px] text-[#A1A1A6]">{p.body}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 py-24 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-8 rounded-[28px] p-10 text-white md:p-14" style={{ background: ACCENT }}>
        <div className="flex max-w-[640px] flex-col gap-3">
          <h2 className="m-0 text-[clamp(28px,3.2vw,42px)] font-black leading-[1.25]">
            先花 15 分鐘，
            <br />
            看看你的廣告素材還能怎麼做。
          </h2>
          <p className="m-0 text-base">填寫 5 題簡短評估，我們會依你的廣告規模建議合適的月度產線。</p>
        </div>
        <Link href="/assess" className="group inline-flex min-h-14 items-center gap-2 rounded-full bg-[#0B0B0C] px-7 font-bold text-[#F2F1EE] transition hover:opacity-90">
          預約 15 分鐘免費評估
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
