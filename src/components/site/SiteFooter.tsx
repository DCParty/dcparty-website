import Link from "next/link";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { COMPANY_ADDRESS, CONTACT_EMAIL, DCFILMS_URL, DCFILMSCHOOL_URL, FACEBOOK_URL, FONT_EN_TC, INSTAGRAM_URL, LEGAL_ENTITY_NAME, LINKEDIN_URL } from "@/lib/site-config";
import { DcpartyLogoVertical } from "./Logo";

const MENU = [
  { name: "三大引擎", href: "/#engines" },
  { name: "整合案例", href: "/#work" },
  { name: "訂閱方案", href: "/#pricing" },
  { name: "部落格", href: "/blog" },
  { name: "預約評估", href: "/assess" },
  { name: "隱私權政策", href: "/privacy" },
] as const;

/** 網址留空的社群不顯示 */
const SOCIALS = [
  { name: "Instagram", href: INSTAGRAM_URL, Icon: Instagram },
  { name: "LinkedIn", href: LINKEDIN_URL, Icon: Linkedin },
  { name: "Facebook", href: FACEBOOK_URL, Icon: Facebook },
].filter((s) => s.href);

const link = "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** 滿版品牌橘紅頁尾（品牌手冊 p.30）：白字對 #DA3915 對比 4.58:1，符合 AA */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-brand-red text-white" style={{ fontFamily: FONT_EN_TC }}>
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-x-14 gap-y-10 px-6 pb-10 pt-14 md:px-8">
        <Link href="/" aria-label="DCParty 首頁" className={`shrink-0 ${link}`}>
          <DcpartyLogoVertical className="h-[120px] w-auto md:h-[140px]" />
        </Link>

        <nav aria-label="頁尾選單" className="flex flex-col gap-1 text-base font-semibold">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className={`inline-flex min-h-9 items-center self-start ${link}`}>
              {m.name}
            </Link>
          ))}
        </nav>

        <div className="flex max-w-[420px] flex-col gap-2 border-l border-white/80 pl-6 text-[15px] leading-[1.7]">
          <span className="font-semibold">{LEGAL_ENTITY_NAME}</span>
          <span>{COMPANY_ADDRESS}</span>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`self-start font-semibold ${link}`}>
            {CONTACT_EMAIL}
          </a>
          <span className="mt-2">
            集團連結：
            <a href={DCFILMS_URL} target="_blank" rel="noopener noreferrer" className={link}>
              DC Films (dcfilms.tv)
            </a>
            <span aria-hidden className="mx-2">
              ｜
            </span>
            <a href={DCFILMSCHOOL_URL} target="_blank" rel="noopener noreferrer" className={link}>
              DC Film School
            </a>
          </span>
        </div>

        {SOCIALS.length > 0 && (
          <div className="flex items-center gap-4 md:ml-auto">
            {SOCIALS.map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={`inline-flex h-11 w-11 items-center justify-center ${link}`}>
                <Icon className="h-[27px] w-[27px]" aria-hidden />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="mx-auto max-w-[1240px] border-t border-white/40 px-6 py-5 text-xs font-extralight tracking-[0.06em] md:px-8">
        © {year} DCPARTY. All rights reserved.
      </div>
    </footer>
  );
}
