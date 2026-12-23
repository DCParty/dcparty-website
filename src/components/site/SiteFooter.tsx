import Link from "next/link";
import { Instagram, Linkedin } from "lucide-react";
import { COMPANY_ADDRESS, CONTACT_EMAIL, DCFILMS_URL, DCFILMSCHOOL_URL, FACEBOOK_URL, FONT_EN, INSTAGRAM_URL, LEGAL_ENTITY_NAME, LINE_URL, LINKEDIN_URL, NAV_LINKS } from "@/lib/site-config";
import { BrandLockup } from "./SiteNav";

/** 網址留空的社群不顯示 */
const SOCIALS = [
  { name: "Instagram", href: INSTAGRAM_URL, Icon: Instagram },
  { name: "LinkedIn", href: LINKEDIN_URL, Icon: Linkedin },
].filter((s) => s.href);

const item = "inline-flex min-h-9 items-center self-start text-sm text-[#D8D8DC] hover:text-white";
const head = "mb-2 text-[13px] tracking-[0.1em] text-[#8E8E93]";

/**
 * 深色頁尾（沿用改版前的版型），加上營運主體資訊與集團連結。
 * 底色寫在頁尾本身：案例頁是米色底，靠頁面底色會變成白字配米色。
 * minimal：評估表單頁用的精簡版，只留公司資訊、聯絡與隱私權政策，不放會把人帶離表單的選單。
 */
export function SiteFooter({ minimal = false }: { minimal?: boolean }) {
  const year = new Date().getFullYear();

  if (minimal) {
    return (
      <footer className="border-t border-[#221F1E] bg-black">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-10 gap-y-3 px-6 pb-24 pt-8 text-[13px] text-[#8E8E93] sm:pb-8 md:px-8">
          {/* 手機版底部多留空間，避免浮動 LINE 按鈕蓋住地址 */}
          <div className="flex flex-col gap-0.5 leading-[1.7]">
            <span>
              © {year} DCPARTY・{LEGAL_ENTITY_NAME}
            </span>
            <span>{COMPANY_ADDRESS}</span>
          </div>
          <div className="flex flex-wrap gap-x-6">
            <a href={`mailto:${CONTACT_EMAIL}`} className={item}>
              {CONTACT_EMAIL}
            </a>
            <Link href="/privacy" className={item}>
              隱私權政策
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[#221F1E] bg-black">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-12 px-6 py-16 md:px-8">
        <div className="flex max-w-[400px] flex-col gap-4">
          <Link href="/" aria-label="DCParty 首頁" className="self-start">
            <BrandLockup />
          </Link>
          <p className="m-0 text-[15px] text-[#A1A1A6]">台北的品牌官網與行銷素材設計團隊。官網建置、活動頁設計、廣告與社群視覺，固定月費、每月準時交付。</p>
          <div className="flex flex-col gap-0.5 text-[13px] leading-[1.7] text-[#8E8E93]">
            <span>{LEGAL_ENTITY_NAME}</span>
            <span>{COMPANY_ADDRESS}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-16 gap-y-10">
          <nav aria-label="頁尾選單：服務" className="flex flex-col gap-1">
            <span className={head}>服務</span>
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className={item}>
                {l.name}
              </a>
            ))}
            <Link href="/landing-page" className={item}>
              活動頁設計
            </Link>
          </nav>
          <nav aria-label="頁尾選單：更多" className="flex flex-col gap-1">
            <span className={head}>更多</span>
            <Link href="/assess" className={item}>
              預約 15 分鐘評估
            </Link>
            <Link href="/blog" className={item}>
              部落格
            </Link>
            <Link href="/privacy" className={item}>
              隱私權政策
            </Link>
          </nav>
          <div className="flex flex-col gap-1">
            <span className={head}>聯絡</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className={item}>
              {CONTACT_EMAIL}
            </a>
            <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className={item}>
              LINE 官方帳號
            </a>
            {SOCIALS.map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={`${item} gap-2`}>
                <Icon className="h-4 w-4" aria-hidden />
                {name}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <span className={head}>集團連結</span>
            <a href={DCFILMS_URL} target="_blank" rel="noopener noreferrer" className={item}>
              DC Films（影片製作）
            </a>
            <a href={DCFILMSCHOOL_URL} target="_blank" rel="noopener noreferrer" className={item}>
              DC Film School
            </a>
            {FACEBOOK_URL && (
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={item}>
                DC Films Facebook
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] border-t border-[#221F1E] px-6 py-6 text-[13px] text-[#8E8E93] md:px-8" style={{ fontFamily: FONT_EN }}>
        © {year} DCPARTY. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
}
