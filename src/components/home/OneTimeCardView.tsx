import Link from "next/link";
import { CheckIcon } from "@/components/site/ui";
import { CASE_OFFER, CASE_OFFER_LIMIT, CASE_OFFER_ON } from "@/lib/offer";
import type { OneTimeCard } from "./data";

/** 單次方案卡片（首頁定價區、活動頁設計服務頁共用）。href：從服務頁進入時改帶來源參數，同時不顯示「詳細說明」連結 */
export function OneTimeCardView({ card: c, href }: { card: OneTimeCard; href?: string }) {
  // 案例合作價開放期間，首頁的活動頁卡片加一段說明，連到服務頁看條件
  const offer = c.key === "pilot" && !href && CASE_OFFER_ON;
  return (
    <div className="flex flex-col gap-5 rounded-[22px] bg-brand-gray p-7">
      <div className="flex flex-col gap-2">
        <span className={`self-start rounded-full px-2.5 py-1 text-[12px] font-bold text-white ${c.primary ? "bg-brand-red" : "bg-black/35"}`}>{c.badge}</span>
        <span className="text-xl font-black">{c.name}</span>
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-[24px] font-black tracking-tight">{c.price}</span>
          {c.priceNote && <span className="text-[13px] text-[#E7E5E4]">{c.priceNote}</span>}
        </span>
        <p className="m-0 text-[15px] text-[#E7E5E4]">{c.lead}</p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-[1.65] text-white">
        {c.items.map((it) => (
          <li key={it.text} className="flex gap-2.5">
            <CheckIcon size={15} className="mt-[5px] flex-none text-white" />
            <span>
              {it.title && <b className="font-bold">{it.title}：</b>}
              {it.text}
            </span>
          </li>
        ))}
      </ul>
      {c.note && <p className="m-0 text-[13px] leading-[1.7] text-[#E7E5E4]">{c.note}</p>}
      {offer && (
        <div className="flex flex-col gap-0.5 rounded-xl bg-black/35 px-4 py-3">
          <span className="text-[15px] font-bold">
            案例合作價 {CASE_OFFER.price}（{CASE_OFFER_LIMIT}）
          </span>
          <span className="text-[13px] text-[#E7E5E4]">內容相同，條件是願意公開作品與成效。</span>
          <Link href="/landing-page#case-offer" className="inline-flex min-h-11 items-center self-start text-[15px] font-bold underline underline-offset-4 hover:no-underline">
            看合作條件
          </Link>
        </div>
      )}
      {c.more && !href && (
        <Link href={c.more.href} className="mt-auto inline-flex min-h-11 items-center self-start text-[15px] font-bold underline underline-offset-4 hover:no-underline">
          {c.more.label}
        </Link>
      )}
      <Link
        href={href ?? c.href}
        className={`${c.more && !href ? "" : "mt-auto "}flex min-h-[52px] items-center justify-center rounded-full font-bold transition-colors ${
          c.primary ? "bg-brand-red text-white hover:bg-brand-red-hover" : "bg-white text-black hover:bg-[#E7E5E4]"
        }`}
      >
        {c.cta}
      </Link>
    </div>
  );
}
