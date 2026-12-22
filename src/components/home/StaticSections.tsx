import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ACCENT, FONT_EN_TC, FONT_EN, SHOWREEL_POSTER, SHOWREEL_SRC } from "@/lib/site-config";
import { AnchorAlias, CheckIcon, SectionHead } from "@/components/site/ui";
import type { PartnerLogo } from "@/lib/types";
import { LpScreen, Phone, VisualScreen } from "./EnginesDemo";
import { COMPARE_HEAD, COMPARE_NOTE, COMPARE_ROWS, HERO, INDUSTRIES, METRICS, PROCESS, TRUST_TITLE } from "./data";
import { Showreel } from "./Showreel";

export function Hero() {
  const ind = INDUSTRIES.clinic;
  const reel = Boolean(SHOWREEL_SRC && SHOWREEL_POSTER);
  return (
    <section id="top" className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 px-6 pb-20 pt-36 md:px-8 lg:pt-40">
      <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-7">
        <p className="m-0 flex items-center gap-2.5 text-sm tracking-[0.12em] text-[#A1A1A6]">
          <span className="h-px w-6 flex-none" style={{ background: ACCENT }} aria-hidden />
          {/* 兩段 inline-block：手機寬度放不下時在破折號後換行，不會把「隊」單獨擠到第二行 */}
          <span>
            <span className="inline-block">{HERO.eyebrow[0]}&nbsp;</span>
            <span className="inline-block">{HERO.eyebrow[1]}</span>
          </span>
        </p>
        <h1 className="m-0 text-[clamp(36px,4.6vw,64px)] font-black leading-[1.18] tracking-[-0.02em]">
          從品牌官網
          <br />
          到每月行銷素材，
          <br />
          {/* 兩段 inline-block：放得下就同一行，放不下只在「隊」之後斷行，避免「。」單獨落到下一行 */}
          <span style={{ color: ACCENT }}>
            <span className="inline-block">一個團隊</span>
            <span className="inline-block">
              全部包辦<span className="text-white">。</span>
            </span>
          </span>
        </h1>
        <p className="m-0 max-w-[580px] text-lg text-[#C7C7CC]">{HERO.sub}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/assess" className="group inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand-red px-7 text-base font-bold text-white transition-colors hover:bg-brand-red-hover">
            預約 15 分鐘免費評估
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <a href="#work" className="inline-flex min-h-14 items-center rounded-full border border-[#34302F] px-6 text-base transition hover:border-[#46413F]">
            查看整合案例 →
          </a>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm text-[#A1A1A6]">
          {HERO.chips.map((t) => (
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
              <LpScreen ind={ind} brand={ind.sample} done={false} />
            </Phone>
            <div className="absolute right-0 top-[110px] origin-top-right scale-[0.8]">
              <Phone>
                <VisualScreen ind={ind} brand={ind.sample} fmt="story" car={0} />
              </Phone>
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-[#8E8E93]">示意畫面：官網預約頁＋社群限動視覺</span>
          </div>
        </div>
      )}
    </section>
  );
}

export function TrustSection({ logos }: { logos: PartnerLogo[] }) {
  return (
    <section className="border-t border-[#221F1E]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-16 md:px-8">
        <h2 className="m-0 text-center text-lg font-bold text-[#C7C7CC]">{TRUST_TITLE}</h2>
        {/* 合作品牌一律用文字呈現（不放 Logo 圖檔），名單來源見 lib/cases.ts pickLogoWall() */}
        {logos.length > 0 && (
          <ul aria-label="合作品牌" className="m-0 flex list-none flex-wrap items-center justify-center gap-x-10 gap-y-4 p-0">
            {logos.map((l) => (
              <li key={l.id} className="text-lg font-semibold tracking-[0.02em] text-[#A1A1A6]">
                {l.name}
              </li>
            ))}
          </ul>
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
              為什麼成長中的品牌不再只靠
              <br className="hidden md:block" />
              「自建團隊」或「分頭外包」？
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
        <SectionHead eyebrow="每月 4 週固定節奏" title="不用每天在 LINE 追進度，我們主導每個月的產出節奏" />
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

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 py-24 md:px-8">
      <AnchorAlias id="contact" />
      <div className="flex flex-wrap items-center justify-between gap-8 rounded-[28px] bg-brand-red p-10 text-white md:p-14">
        <div className="flex max-w-[640px] flex-col gap-3">
          <h2 className="m-0 text-[clamp(28px,3.2vw,42px)] font-black leading-[1.25]">
            先花 15 分鐘，
            <br />
            看看你的官網和素材還能怎麼做。
          </h2>
          <p className="m-0 text-base">填寫 5 題簡短評估，我們會依你的需求建議合適的方案。</p>
        </div>
        <Link href="/assess" className="group inline-flex min-h-14 items-center gap-2 rounded-full bg-black px-7 font-bold text-white transition hover:opacity-90">
          預約 15 分鐘免費評估
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
