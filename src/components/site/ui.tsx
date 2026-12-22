import { ACCENT_TEXT, FONT_EN_TC } from "@/lib/site-config";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 text-sm tracking-[0.12em]" style={{ color: ACCENT_TEXT }}>
      {children}
    </p>
  );
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex max-w-[760px] flex-col gap-3">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="m-0 text-[clamp(30px,3.4vw,44px)] font-black leading-[1.25] tracking-[-0.02em]">{title}</h2>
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

/** 深色頁面的外框（字體、底色），首頁、評估頁、隱私權頁共用 */
export function DarkShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] selection:bg-[#FFFFFF] selection:text-[#000000]" style={{ fontFamily: FONT_EN_TC, lineHeight: 1.6 }}>
      {children}
    </div>
  );
}
