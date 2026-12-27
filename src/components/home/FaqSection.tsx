"use client";

import { useState } from "react";
import Link from "next/link";
import { ACCENT } from "@/lib/site-config";
import { Eyebrow, Phrases } from "@/components/site/ui";
import { FAQS } from "./data";

type Faq = { q: string; a: string };

export function FaqSection({ faqs = FAQS, title = "合作前，你可能想先知道" }: { faqs?: readonly Faq[]; title?: string }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="scroll-mt-20 lg:scroll-mt-24">
      <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-6 py-24 md:px-8">
        <div className="flex flex-col gap-3">
          <Eyebrow>常見問題</Eyebrow>
          <h2 className="m-0 text-[clamp(30px,3.4vw,44px)] font-black leading-[1.25] tracking-[-0.02em]">
            <Phrases text={title} />
          </h2>
        </div>
        <div className="flex flex-col">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-t border-[#2B2827] last:border-b">
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex min-h-16 w-full items-center justify-between gap-4 py-[18px] text-left text-[17px] font-bold"
                  >
                    {f.q}
                    <span aria-hidden className="text-2xl font-normal transition-transform" style={{ color: ACCENT, transform: isOpen ? "rotate(45deg)" : "none" }}>
                      +
                    </span>
                  </button>
                </h3>
                {/* 收合時仍輸出在 HTML（只是隱藏），搜尋引擎才讀得到全部答案 */}
                <p id={`faq-${i}`} hidden={!isOpen} className="dc-pop m-0 pb-[22px] text-base text-[#A1A1A6]">
                  {f.a}
                </p>
              </div>
            );
          })}
        </div>
        <p className="m-0 text-[15px] text-[#A1A1A6]">
          還是想先對過自己的官網與素材？可以
          <Link href="/assess" className="mx-1 font-bold text-white underline underline-offset-4">
            預約 15 分鐘免費評估
          </Link>
          ，我們會依你的現況建議下一步。
        </p>
      </div>
    </section>
  );
}
