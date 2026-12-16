import { ACCENT_TEXT } from "@/lib/site-config";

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
    <div className="min-h-screen bg-[#0B0B0C] text-[#F2F1EE] selection:bg-[#F2F1EE] selection:text-[#0B0B0C]" style={{ fontFamily: "'Space Grotesk', 'Noto Sans TC', sans-serif", lineHeight: 1.6 }}>
      {children}
    </div>
  );
}
