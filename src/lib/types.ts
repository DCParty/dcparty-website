export type CaseType = "真實專案" | "概念示範 Demo";

export type WorkItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  image?: string;
  url?: string;
  description?: string;
  /** Notion「案例標籤」：真實專案／概念示範 Demo；沒填時由 caseTypeOf() 推斷 */
  caseType?: CaseType;
  /** Notion「產業」 */
  industry?: string;
  /** Notion「交付套組」，例如：效能廣告短片 ×2 ＋ 檔期廣告圖 ×12 ＋ 預約導流活動頁 ×1 */
  deliverables?: string;
  /** Notion「交付亮點」：只寫可自證的製作事實（交期、規格），不寫成效數字 */
  highlight?: string;
  /** Notion「廣告樣片」：影片或圖片網址 */
  adSample?: string;
  /** Notion「廣告視覺」：圖片網址 */
  adVisual?: string;
};

export type PartnerLogo = { id: string; name: string; logo?: string };
