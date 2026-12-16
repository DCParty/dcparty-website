import Link from "next/link";
import { CONTACT_EMAIL, FACEBOOK_URL, LINE_URL, NAV_LINKS } from "@/lib/site-config";
import { BrandLockup } from "./SiteNav";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[#1F1F23]">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-12 px-6 py-16 md:px-8">
        <div className="flex max-w-[380px] flex-col gap-4">
          <BrandLockup size="sm" />
          <p className="m-0 text-[15px] text-[#A1A1A6]">品牌專屬 AI 成長創意團隊。AI 廣告影片、轉換視覺與高成交活動頁，每月固定節奏交付。</p>
        </div>
        <div className="flex flex-wrap gap-16">
          <div className="flex flex-col gap-1">
            <span className="mb-2 text-[13px] tracking-[0.1em] text-[#8E8E93]">月訂產線</span>
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
                {l.name}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <span className="mb-2 text-[13px] tracking-[0.1em] text-[#8E8E93]">更多</span>
            <Link href="/assess" className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              預約 15 分鐘評估
            </Link>
            <Link href="/blog" className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              部落格
            </Link>
            <Link href="/privacy" className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              隱私權政策
            </Link>
          </div>
          <div className="flex flex-col gap-1">
            <span className="mb-2 text-[13px] tracking-[0.1em] text-[#8E8E93]">聯絡</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              {CONTACT_EMAIL}
            </a>
            <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              LINE 官方帳號
            </a>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-sm text-[#D8D8DC] hover:text-white">
              Facebook
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] border-t border-[#1F1F23] px-6 py-6 text-[13px] text-[#8E8E93] md:px-8" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        © {year} DCPARTY × DC FILMS. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
}
