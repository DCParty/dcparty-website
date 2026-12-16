"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { FONT_EN, NAV_LINKS } from "@/lib/site-config";
import { DcpartyLogo } from "./Logo";

/**
 * 官方 Logo＋「× DC FILMS」副標。
 * 副標放在 Logo 淨空區（一個「C」高度 ≈ Logo 高度的 0.44 倍）之外，Logo 本身不做任何改動。
 * 導覽列：手機 32px、桌機 44px（規格 44–50px）。
 * 首屏導覽列疊在紅色弧形上，紅底配灰字或紅字都看不清，所以 Logo、副標與選單一律用白字。
 */
export function BrandLockup() {
  return (
    <span className="inline-flex items-center gap-4 lg:gap-5">
      <DcpartyLogo className="h-8 w-auto text-white lg:h-11" />
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-white lg:text-[13px]" style={{ fontFamily: FONT_EN }}>
        <span className="text-white/70" aria-hidden>
          ×
        </span>
        DC FILMS
      </span>
    </span>
  );
}

/**
 * 全站導覽列。首頁以外的頁面也用同一份，所以連結一律寫成 /#section。
 * solid：一開始就顯示深色底（部落格、案例頁沒有深色首屏可以墊在透明導覽列下面）。
 */
export function SiteNav({ minimal = false, solid = false }: { minimal?: boolean; solid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid || scrolled || open ? "border-b border-[#221F1E] bg-[rgba(0,0,0,0.88)] backdrop-blur-md" : "bg-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1240px] lg:h-[88px] items-center justify-between gap-6 px-6 md:px-8">
        <Link href="/" aria-label="DCParty 首頁" className="shrink-0">
          <BrandLockup />
        </Link>
        {minimal ? (
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-white/90 hover:text-white">
            ← 回首頁
          </Link>
        ) : (
          <>
            <nav aria-label="主選單" className="hidden items-center gap-7 text-[15px] lg:flex">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} className="font-semibold text-white/90 transition-colors hover:text-white hover:underline hover:underline-offset-8">
                  {l.name}
                </a>
              ))}
              <Link href="/assess" className="inline-flex min-h-11 items-center rounded-full bg-brand-red px-5 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover">
                預約 15 分鐘評估
              </Link>
            </nav>
            <button type="button" aria-label={open ? "關閉選單" : "開啟選單"} aria-expanded={open} className="inline-flex min-h-11 min-w-11 items-center justify-center text-white lg:hidden" onClick={() => setOpen((v) => !v)}>
              {open ? <X /> : <Menu />}
            </button>
          </>
        )}
      </div>
      {!minimal && open && (
        <nav aria-label="行動版選單" className="flex flex-col gap-1 border-t border-[#221F1E] px-6 pb-6 pt-3 lg:hidden">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg text-[#D8D8DC]">
              {l.name}
            </a>
          ))}
          <Link href="/assess" onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-red font-bold text-white">
            預約 15 分鐘評估
          </Link>
        </nav>
      )}
    </header>
  );
}
