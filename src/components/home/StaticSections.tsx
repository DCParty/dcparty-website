import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ACCENT, FONT_EN_TC, FONT_EN, SHOWREEL_POSTER, SHOWREEL_SRC } from "@/lib/site-config";
import { CheckIcon, SectionHead } from "@/components/site/ui";
import type { PartnerLogo } from "@/lib/types";
import { AdVideoScreen, LpScreen, Phone } from "./EnginesDemo";
import { COMPARE_HEAD, COMPARE_NOTE, COMPARE_ROWS, INDUSTRIES, METRICS, PROCESS, TRUST_BACKING, TRUST_TITLE } from "./data";
import { Showreel } from "./Showreel";

export function Hero() {
  const ind = INDUSTRIES.ecom;
  const reel = Boolean(SHOWREEL_SRC && SHOWREEL_POSTER);
  return (
    <section id="top" className="relative overflow-hidden">
      {/* 品牌手冊 P.29：左上紅色弧形＋右上 #3e3a39 灰色區塊，下方黑底 */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[300px] bg-brand-gray md:h-[340px] lg:h-[380px]">
        <div className="absolute left-0 top-0 h-full w-[88%] rounded-br-[100%] bg-brand-red md:w-[64%]" />
      </div>
      <div className="relative mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 px-6 pb-20 pt-32 md:px-8 lg:pt-40">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-7">
          <p className="m-0 flex items-start gap-2.5 text-sm font-semibold tracking-[0.08em] text-white">
            <span className="mt-[0.6em] h-px w-6 flex-none bg-white" aria-hidden />
            DCPARTY × DC FILMS — 承襲 15 年商業廣告導演美學的 AI 成長創意團隊
          </p>
          <h1 className="m-0 text-[clamp(36px,4.6vw,64px)] font-black leading-[1.18] tracking-[-0.02em] text-white">
            不用自建三人團隊，
            <br />
            用單一月費，
            <br />
            直接啟動專屬你的
            <br />
            {/* 重點字：紅字墊黑底（手冊 P.29 的 catch 字底條），不管落在紅色弧形、灰色區塊或黑底上都看得清楚。
                兩段 inline-block：放得下就同一行，放不下只在「與」之後斷行。 */}
            <span className="bg-black" style={{ color: ACCENT }}>
              <span className="inline-block">「AI 廣告與</span>
              <span className="inline-block">
                轉換產線」<span className="text-white">。</span>
              </span>
            </span>
          </h1>
          <p className="m-0 max-w-[580px] text-lg text-[#C7C7CC]">整合 30 秒內 AI 效能廣告短片、轉換視覺設計與高成交活動頁。告別素材疲乏與漫長外包報價，每月固定節奏交付，讓你的廣告預算花在刀口上。</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/assess" className="group inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand-red px-7 text-base font-bold text-white transition-colors hover:bg-brand-red-hover">
              預約 15 分鐘免費評估
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <a href="#work" className="inline-flex min-h-14 items-center rounded-full border border-[#34302F] px-6 text-base transition hover:border-[#46413F]">
              查看完整整合案例 →
            </a>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm text-[#A1A1A6]">
            {["DC Films 旗下數位品牌", "季約制專屬產線", "每月固定配額交付"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckIcon size={14} className="text-[#E47057]" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        {reel ? (
          <div className="relative min-w-0 flex-[1_1_440px]">
            <Showreel src={SHOWREEL_SRC} poster={SHOWREEL_POSTER} />
          </div>
        ) : (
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
        )}
      </div>
    </section>
  );
}

export function TrustSection({ logos }: { logos: PartnerLogo[] }) {
  return (
    <section className="border-t border-[#221F1E]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-16 md:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="m-0 text-[clamp(20px,2.2vw,26px)] font-black">{TRUST_TITLE}</h2>
          <p className="m-0 max-w-[720px] text-[15px] leading-[1.75] text-[#A1A1A6]">{TRUST_BACKING}</p>
        </div>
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
            <div key={m.num} className="flex flex-col gap-2 rounded-[18px] border border-[#2B2827] bg-[#0E0E0E] p-6">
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
    <section id="compare" className="scroll-mt-20 lg:scroll-mt-24 border-t border-[#221F1E]">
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
        <div className="overflow-x-auto rounded-[20px] border border-[#2B2827]">
          <table className="w-full min-w-[880px] border-collapse text-left text-[15px]">
            <thead>
              <tr className="bg-[#141211]">
                {COMPARE_HEAD.map((h, i) => (
                  <th key={h} scope="col" className={`px-6 py-[18px] text-sm font-bold ${i === 3 ? "" : "text-[#A1A1A6]"}`} style={i === 3 ? { color: "#E47057", background: "#1A1210" } : undefined}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row[0]} className="border-t border-[#221F1E]">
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
    <section id="process" className="scroll-mt-20 lg:scroll-mt-24 border-t border-[#221F1E]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-24 md:px-8">
        <SectionHead eyebrow="月度 4 週標準化產線" title="不用每天在 LINE 追進度，我們主導每個月的產出節奏" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {PROCESS.map((p) => (
            <div key={p.week} className="flex flex-col gap-3 rounded-[18px] border border-[#2B2827] bg-[#0E0E0E] p-6">
              <span className="text-[13px] font-bold tracking-[0.08em] text-[#E47057]" style={{ fontFamily: FONT_EN }}>
                {p.week}
              </span>
              <h3 className="m-0 text-xl font-black">{p.title}</h3>
              {"split" in p ? (
                <div className="flex flex-col gap-2.5">
                  {p.split.map((s) => (
                    <p key={s.who} className="m-0 text-[15px] text-[#A1A1A6]">
                      <span className="mb-0.5 block text-sm font-bold text-[#FFFFFF]">{s.who}</span>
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
