"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ACCENT, NAV_LINKS } from "@/lib/site-config";

export function BrandLockup({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <span className={`inline-flex items-baseline gap-2.5 font-bold ${size === "md" ? "text-xl" : "text-base"}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
      <span className="tracking-[0.08em]">DCPARTY</span>
      <span style={{ color: ACCENT }} aria-hidden>
        ×
      </span>
      <span className={`tracking-[0.12em] text-[#C7C7CC] ${size === "md" ? "text-sm" : "text-xs"}`}>DC FILMS</span>
    </span>
  );
}

/** 全站導覽列。首頁以外的頁面也用同一份，所以連結一律寫成 /#section。 */
export function SiteNav({ minimal = false }: { minimal?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "border-b border-[#1F1F23] bg-[rgba(11,11,12,0.88)] backdrop-blur-md" : "bg-transparent"}`}>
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
              <Link href="/assess" className="inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-[#0B0B0C] transition hover:opacity-90" style={{ background: ACCENT }}>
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
          <Link href="/assess" onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full font-bold text-[#0B0B0C]" style={{ background: ACCENT }}>
            預約 15 分鐘評估
          </Link>
        </nav>
      )}
    </header>
  );
}
