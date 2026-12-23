import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ACCENT_TEXT, FONT_EN_TC } from "@/lib/site-config";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 text-sm tracking-[0.12em]" style={{ color: ACCENT_TEXT }}>
      {children}
    </p>
  );
}

/** 中文標題在逗號後換行，不讓瀏覽器從詞的中間斷開（每段 inline-block，放得下時仍在同一行） */
export function Phrases({ text }: { text: string }) {
  return text.split(/(?<=，)/).map((s) => (
    <span key={s} className="inline-block">
      {s}
    </span>
  ));
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex max-w-[760px] flex-col gap-3">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="m-0 text-[clamp(30px,3.4vw,44px)] font-black leading-[1.25] tracking-[-0.02em]">{typeof title === "string" ? <Phrases text={title} /> : title}</h2>
      {children}
    </div>
  );
}

/** 舊版首頁用過的錨點（/#cases、/#services、/#contact）。放在現在對應區塊的最上方，舊連結才會捲到正確位置 */
export function AnchorAlias({ id }: { id: string }) {
  return <span id={id} aria-hidden className="block h-0 scroll-mt-20 lg:scroll-mt-24" />;
}

export function CheckIcon({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

/** 頁面最後的紅底行動區塊 */
export function CtaBanner({ title, body, cta, href }: { title: React.ReactNode; body: string; cta: string; href: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-8 rounded-[28px] bg-brand-red p-10 text-white md:p-14">
      <div className="flex max-w-[640px] flex-col gap-3">
        <h2 className="m-0 text-[clamp(28px,3.2vw,42px)] font-black leading-[1.25]">{title}</h2>
        <p className="m-0 text-base">{body}</p>
      </div>
      <Link href={href} className="group inline-flex min-h-14 items-center gap-2 rounded-full bg-black px-7 font-bold text-white transition hover:opacity-90">
        {cta}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </div>
  );
}

/** 深色頁面的外框（字體、底色），首頁、評估頁、隱私權頁共用 */
export function DarkShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] selection:bg-[#FFFFFF] selection:text-[#000000]" style={{ fontFamily: FONT_EN_TC, lineHeight: 1.6 }}>
      {children}
    </div>
  );
}
