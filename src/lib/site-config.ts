/** 全站共用的聯絡資訊與品牌字樣。聯絡信箱統一用 hello@，不再從 Notion 讀取，避免 CMS 舊值蓋掉。 */
export const CONTACT_EMAIL = "hello@dcparty.co";
export const LINE_URL = "https://line.me/ti/p/@936qaahz";
export const FACEBOOK_URL = "https://www.facebook.com/DCFILMS.TV/";

export const BRAND_NAME = "DCParty";
/** 隱私權政策中的營運單位全銜。上線前請改成實際登記名稱（公司全銜或商號名稱）。 */
export const LEGAL_ENTITY_NAME = "[請填入公司全銜或商號名稱]";
export const BRAND_LOCKUP = "DCPARTY × DC FILMS";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dcparty.co").replace(/\/$/, "");

export const ACCENT = "#E23D28";
/** 深色底上的強調文字色（ACCENT 往白色混 28%），對比度足夠做小字 */
export const ACCENT_TEXT = "#E9796B";

export const NAV_LINKS = [
  { name: "三大引擎", href: "/#engines" },
  { name: "整合案例", href: "/#cases" },
  { name: "合作流程", href: "/#process" },
  { name: "訂閱方案", href: "/#pricing" },
  { name: "常見問題", href: "/#faq" },
] as const;
