"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ACCENT, FONT_EN, NAV_LINKS } from "@/lib/site-config";
import { DcpartyLogo } from "./Logo";

/**
 * 官方 Logo＋「× DC FILMS」聯名標示。
 * 聯名文字放在 Logo 淨空區（一個「C」高度 ≈ Logo 高度的 0.44 倍）之外，Logo 本身不做任何改動。
 */
export function BrandLockup({ size = "md" }: { size?: "md" | "sm" }) {
  const md = size === "md";
  return (
    <span className={`inline-flex items-center ${md ? "gap-3.5 md:gap-4" : "gap-3"}`}>
      <DcpartyLogo className={`w-auto text-white ${md ? "h-[26px] md:h-[30px]" : "h-[26px]"}`} />
      <span className={`inline-flex items-center gap-1.5 font-semibold tracking-[0.12em] text-[#C7C7CC] ${md ? "text-[11px] md:text-xs" : "text-[11px]"}`} style={{ fontFamily: FONT_EN }}>
        <span style={{ color: ACCENT }} aria-hidden>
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
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid || scrolled || open ? "border-b border-[#1F1F23] bg-[rgba(11,11,12,0.88)] backdrop-blur-md" : "bg-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-6 md:px-8">
        <Link href="/" aria-label="DCParty 首頁" className="shrink-0">
          <BrandLockup />
        </Link>
        {minimal ? (
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-[#C7C7CC] hover:text-white">
            ← 回首頁
          </Link>
        ) : (
          <>
            <nav aria-label="主選單" className="hidden items-center gap-7 text-[15px] lg:flex">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} className="text-[#C7C7CC] transition-colors hover:text-white">
                  {l.name}
                </a>
              ))}
              <Link href="/assess" className="inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-white transition hover:opacity-90" style={{ background: ACCENT }}>
                預約 15 分鐘評估
              </Link>
            </nav>
            <button type="button" aria-label={open ? "關閉選單" : "開啟選單"} aria-expanded={open} className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#C7C7CC] lg:hidden" onClick={() => setOpen((v) => !v)}>
              {open ? <X /> : <Menu />}
            </button>
          </>
        )}
      </div>
      {!minimal && open && (
        <nav aria-label="行動版選單" className="flex flex-col gap-1 border-t border-[#1F1F23] px-6 pb-6 pt-3 lg:hidden">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg text-[#D8D8DC]">
              {l.name}
            </a>
          ))}
          <Link href="/assess" onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full font-bold text-white" style={{ background: ACCENT }}>
            預約 15 分鐘評估
          </Link>
        </nav>
      )}
    </header>
  );
}
