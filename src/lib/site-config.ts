/** 全站共用的聯絡資訊與品牌字樣。聯絡信箱統一用 hello@，不再從 Notion 讀取，避免 CMS 舊值蓋掉。 */
export const CONTACT_EMAIL = "hello@dcparty.co";
export const LINE_URL = "https://line.me/ti/p/@936qaahz";
/** 15 分鐘評估的 Calendly 活動網址。環境變數 CALENDLY_URL／CALENDLY_PROJECT_URL 有設定時優先採用 */
export const DEFAULT_CALENDLY_URL = "https://calendly.com/dcparty-jeremy/15min";
export const FACEBOOK_URL = "https://www.facebook.com/DCFILMS.TV/";

export const BRAND_NAME = "DCParty";
/** 營運主體（隱私權政策、頁尾、個資同意文字）。依官網改版最終規格書 v2.0 */
export const LEGAL_ENTITY_NAME = "迪斯夢想股份有限公司";
export const COMPANY_ADDRESS = "105 台北市松山區南京東路五段250巷36弄46號4F";
export const COMPANY_ADDRESS_EN = "4F., No. 46, Aly. 36, Ln. 250, Sec. 5, Nanjing E. Rd., Songshan Dist., Taipei City 105, Taiwan";

/** 集團連結 */
export const DCFILMS_URL = "https://dcfilms.tv/";
export const DCFILMSCHOOL_URL = "https://dcfilmschool.com/";

/** 頁尾社群圖示：留空的不顯示（IG、LinkedIn 網址待提供） */
export const INSTAGRAM_URL = "";
export const LINKEDIN_URL = "";

/**
 * 首屏 10 秒無聲循環 Showreel（mp4 網址與預覽圖）。兩者都填了才會播放；
 * 未提供前，首屏右側顯示原本的「廣告短片 → 活動頁」示意畫面。
 */
export const SHOWREEL_SRC = "";
export const SHOWREEL_POSTER = "";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dcparty.co").replace(/\/$/, "");

/** 品牌橘紅 PANTONE 7626 C（品牌手冊）。底色用這個時，上面的字用白色（對比 4.58:1）；深色字只有 4.28:1，不足 AA */
export const ACCENT = "#DA3915";
export const ACCENT_HOVER = "#B82D0E";
/** 深色底上的強調文字色（ACCENT 往白色混 28%），在 #0B0B0C 上對比約 6.3:1，可做小字 */
export const ACCENT_TEXT = "#E47057";

/**
 * 品牌手冊指定英文字體為 Mont（商用授權字體），網站以最接近的免費幾何無襯線 Montserrat 替代；
 * 中文為思源黑體，即 Noto Sans TC（同一套字）。
 */
export const FONT_EN = "'Montserrat', sans-serif";
export const FONT_EN_TC = "'Montserrat', 'Noto Sans TC', sans-serif";

export const NAV_LINKS = [
  { name: "服務項目", href: "/#engines" },
  { name: "整合案例", href: "/#work" },
  { name: "合作流程", href: "/#process" },
  { name: "訂閱方案", href: "/#pricing" },
  { name: "常見問題", href: "/#faq" },
] as const;
