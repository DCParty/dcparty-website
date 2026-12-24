/** 首頁文案。定位：品牌官網與行銷素材設計團隊（DC Films 只作為 30 秒以上影片的轉介夥伴）。改字只要改這裡。 */
import { PILOT_PRICE } from "@/lib/offer";

export const HERO = {
  eyebrow: ["DCPARTY —", "品牌官網與行銷素材設計團隊"],
  sub: "品牌官網、活動頁、廣告與社群視覺，連貼文文案與排程發布一起處理。固定月費、每月準時交付，不用再分頭找網頁公司、設計師和小編。",
  chips: ["形象官網 14 個工作天交初版", "季約制固定月費", "含貼文文案與排程發布"],
} as const;

export const METRICS = [
  { num: "14", unit: " 個工作天", desc: "形象官網企劃與素材定案後，交付初版" },
  { num: "3", unit: " 合 1", desc: "網站工程＋視覺設計＋社群文案，單一窗口" },
  { num: "2", unit: " 輪修正", desc: "每項交付皆含結構化修改輪次（旗艦版 3 輪）" },
  { num: "固定月費", unit: "", desc: "官網維護、視覺、活動頁與短影音一次涵蓋，預算透明無追加" },
] as const;

export const TRUST_TITLE = "為重視轉換與品牌質感的商業團隊打造";

export const COMPARE_HEAD = ["比較項目", "自建內部團隊（設計＋網頁＋小編）", "分頭外包（網頁公司＋設計師＋代操）", "DCParty 月訂方案"] as const;

export const COMPARE_ROWS = [
  ["每月固定成本", "約 NT$130,000 以上（3 人薪資、法定雇主負擔與軟體費）", "網站維護、設計與社群代操各自計費，合計常見 NT$20,000 以上（官網改版另計）", "NT$15,800 – 88,000／月（未稅，固定預算無追加）"],
  ["啟動與交期", "招募與跨職能磨合需 1–2 個月", "三方各自排程，一檔活動要分頭溝通", "簽約當週開工；素材定案後 5 個工作天交付首批"],
  ["品牌一致性", "單一員工難以兼顧網頁工程、平面設計與文案", "官網、廣告圖、貼文各做各的，風格難統一", "同一團隊負責官網與每月素材，視覺語言一致"],
  ["網站維護", "需要另有懂網站的人", "改一段文字也要另外報價、排隊", "月訂含官網內容更新與每月網站健檢"],
] as const;

export const COMPARE_NOTE =
  "註：內部人事與外包費用係依台灣市場一般行情概算（含法定雇主負擔），僅供預算評估參考，實際成本依各企業薪資結構與需求規格而異。";

export const PROCESS = [
  {
    week: "第 1 週 · KICK-OFF",
    title: "本月規劃與素材繳交",
    body: "30 分鐘 Kick-off 確認本月官網更新、視覺主題與活動頁架構；客戶提供產品照片、活動資訊或手機實拍素材。",
  },
  {
    week: "第 2 週 · LAUNCH",
    title: "首批上線",
    body: "素材定案後 5 個工作天內，交付首批社群視覺與貼文文案、官網更新與活動頁初版；短影音同步進入製作。",
  },
  {
    week: "第 3 週 · SCALE",
    title: "放量交付與全數定稿",
    body: "交付當月剩餘視覺與短影音，完成結構化修改、定稿並排程發布。",
  },
  {
    week: "第 4 週 · ITERATE",
    title: "網站健檢與下月規劃",
    split: [
      { who: "Scale／Flagship", body: "依網站與貼文數據覆盤，規劃下月主題與活動頁改版。" },
      { who: "Starter／Growth", body: "完成每月網站健檢，對焦下月檔期排程。" },
    ],
  },
] as const;

export type PlanRow = { label: string; value: string; note?: string; none?: boolean };
export type Plan = {
  key: "starter" | "growth" | "scale" | "flagship";
  name: string;
  fit: string;
  month: string;
  quarter: string;
  rows: PlanRow[];
  cta: string;
  recommended?: boolean;
};

/** 每張方案卡的列順序一致：網站 → 視覺 → 活動頁 → 短影音 → 修改，方便橫向比較 */
const ROW = {
  web: "官網內容更新",
  visual: "廣告與社群視覺",
  lp: "活動頁（LP）",
  video: "社群短影音（15–30 秒直式）",
  revise: "修改與覆盤",
} as const;

export const PLANS: Plan[] = [
  {
    key: "starter",
    name: "Starter 入門版",
    fit: "適合官網剛上線、需要固定維護與社群曝光的小型品牌",
    month: "NT$15,800",
    quarter: "NT$47,400",
    rows: [
      { label: ROW.web, value: "4 次／月", note: "＋每月網站健檢（速度、表單、追蹤碼）" },
      { label: ROW.visual, value: "6 張／月", note: "含貼文文案與排程發布" },
      { label: ROW.lp, value: "不含", none: true },
      { label: ROW.video, value: "不含", none: true },
      { label: ROW.revise, value: "每項含 2 輪免費修正" },
    ],
    cta: "預約入門評估",
  },
  {
    key: "growth",
    name: "Growth 啟動版",
    fit: "適合開始穩定經營社群、每季有檔期活動的品牌",
    month: "NT$29,800",
    quarter: "NT$89,400",
    rows: [
      { label: ROW.web, value: "4 次／月", note: "＋每月網站健檢" },
      { label: ROW.visual, value: "8 張／月", note: "含貼文文案與排程發布" },
      { label: ROW.lp, value: "1 頁／季", note: "每月含 1 次微調" },
      { label: ROW.video, value: "1 支／月" },
      { label: ROW.revise, value: "每項含 2 輪免費修正", note: "不含月度數據覆盤" },
    ],
    cta: "預約啟動評估",
  },
  {
    key: "scale",
    name: "Scale 成長版",
    fit: "適合每月都有檔期、需要持續更新網站與素材的品牌",
    month: "NT$49,800",
    quarter: "NT$149,400",
    rows: [
      { label: ROW.web, value: "8 次／月", note: "＋每月網站健檢" },
      { label: ROW.visual, value: "16 張／月", note: "含輪播／限動、文案與排程發布" },
      { label: ROW.lp, value: "1 頁／月" },
      { label: ROW.video, value: "2 支／月", note: "可做不同開頭版本測試" },
      { label: ROW.revise, value: "每項含 2 輪免費修正", note: "＋月度網站與素材數據覆盤" },
    ],
    cta: "預約 Scale 方案諮詢",
    recommended: true,
  },
  {
    key: "flagship",
    name: "Flagship 旗艦版",
    fit: "適合多品項電商、連鎖品牌與多語系官網",
    month: "NT$88,000",
    quarter: "NT$264,000",
    rows: [
      { label: ROW.web, value: "16 次／月", note: "＋每月網站健檢、更新優先處理" },
      { label: ROW.visual, value: "30 張／月", note: "＋品牌視覺延展" },
      { label: ROW.lp, value: "2 頁／月", note: "＋A/B 測試改版" },
      { label: ROW.video, value: "4 支／月" },
      { label: ROW.revise, value: "每項含 3 輪免費修正", note: "＋雙週策略對焦與數據覆盤" },
    ],
    cta: "洽詢企業客製方案",
  },
];

/** 方案配對小測驗：每個選項對應「公開配額能涵蓋它的最低方案」（PLANS 的索引） */
export const FINDER = [
  { key: "web", label: "每月官網內容更新", opts: [["4 次以內", 0], ["5–8 次", 2], ["9–16 次", 3]] },
  { key: "visual", label: "每月廣告與社群視覺", opts: [["6 張以內", 0], ["7–8 張", 1], ["9–16 張", 2], ["17–30 張", 3]] },
  { key: "lp", label: "活動頁", opts: [["不需要", 0], ["每季 1 頁", 1], ["每月 1 頁", 2], ["每月 2 頁", 3]] },
  { key: "video", label: "社群短影音", opts: [["不需要", 0], ["每月 1 支", 1], ["每月 2 支", 2], ["每月 3–4 支", 3]] },
] as const;

export const PRICING_SUB = "網頁設計月費和社群視覺包月合在同一份方案，不用分開找、分開付。所有月訂方案皆採季約制（3 個月起），以下報價皆為未稅（5% 營業稅另計）。";

export const PRICING_NOTES = [
  "註 1：以上所有方案價格皆為未稅（5% 營業稅另計）。",
  "註 2：月訂方案皆含貼文文案與排程發布；由 DCParty 建置的官網，訂閱期間主機代管與 SSL 持續包含。廣告預算由客戶直接支付給平台，方案不含廣告投放操作與每日留言、私訊回覆。",
  "註 3：官網內容更新 1 次 ＝ 替換 1 個頁面區塊的文字、圖片或活動資訊（不含新增頁面與版型改版）；視覺 1 張 ＝ 1 個尺寸的靜態設計。每月配額採當月使用完畢、不跨月遞延原則。",
] as const;

/** 定價區下方「單次建置／首次體驗」卡片 */
export type OneTimeCard = {
  key: "website" | "website_pro" | "pilot";
  badge: string;
  name: string;
  price: string;
  priceNote?: string;
  lead: string;
  items: { title?: string; text: string }[];
  note?: string;
  cta: string;
  href: string;
  /** 有獨立服務頁的方案，卡片上多一個說明連結 */
  more?: { label: string; href: string };
  primary: boolean;
};

export const ONE_TIME_HEAD = "還不需要月訂？也可以單次建置官網，或先做一頁活動頁試試看";

const HOSTING_NOTE = "含首年主機代管、網域與 SSL（網域以客戶名義登記）；第二年起訂閱任一月訂方案即持續包含，未訂閱則代管費每年 NT$12,000。";

export const ONE_TIME: OneTimeCard[] = [
  {
    key: "website",
    badge: "單次建置",
    name: "形象官網",
    price: "NT$48,000 起",
    priceNote: "未稅",
    lead: "適合剛起步、或需要翻新品牌門面與預約體驗的商家與診所。",
    items: [
      { text: "最多 5 頁響應式官網（首頁、品牌介紹、服務／產品、案例、聯絡與預約）" },
      { text: "預約表單或 LINE 官方帳號導流串接" },
      { text: "GA4、Meta Pixel 埋設與基礎 SEO 設定" },
      { text: "企劃與素材定案後 14 個工作天交付初版，含 2 輪結構化修正" },
    ],
    note: `${HOSTING_NOTE}不含購物車金流、會員後台或客製系統。`,
    cta: "預約官網建置評估",
    href: "/assess?type=website",
    primary: false,
  },
  {
    key: "website_pro",
    badge: "單次建置",
    name: "進階官網",
    price: "NT$88,000 起",
    priceNote: "未稅",
    lead: "適合需要持續發布文章或案例、內容量較多的品牌與企業。",
    items: [
      { text: "最多 10 頁響應式官網＋部落格／案例後台（客戶可自行上稿）" },
      { text: "品牌視覺延展與全站文案撰寫" },
      { text: "GA4、Meta Pixel 與基礎 SEO；多語系可選配" },
      { text: "企劃與素材定案後 21 個工作天交付初版，含 3 輪結構化修正" },
    ],
    note: `${HOSTING_NOTE}多語系依語言數另計。`,
    cta: "預約進階官網評估",
    href: "/assess?type=website_pro",
    primary: false,
  },
  {
    key: "pilot",
    badge: "首次特價・每品牌一次",
    name: "單頁活動頁體驗",
    price: PILOT_PRICE.first,
    priceNote: `未稅，原價 ${PILOT_PRICE.list}`,
    lead: "適合有檔期、廣告或新品要推的品牌，把流量帶到預約、加 LINE 或下單。",
    items: [
      { text: "1 頁行動版優先活動頁，含轉換文案" },
      { text: "預約表單或 LINE 官方帳號導流、GA4／Meta Pixel 埋設" },
      { text: "素材定案後 7 個工作天交付初版，含 2 輪結構化修正" },
      { text: "不綁約，做完再決定要不要簽月訂" },
    ],
    note: `每個品牌都有一次特價機會，第二頁起 ${PILOT_PRICE.list}。含 3 個月主機代管與 SSL；之後轉簽月訂即持續包含，未轉簽可付費續用，每年 NT$6,000。`,
    cta: "預約活動頁體驗",
    href: "/assess?type=pilot",
    more: { label: "看活動頁的內容、時程與常見問題", href: "/landing-page" },
    primary: true,
  },
];

/** 定價區底部：30 秒以上影片轉介 DC Films、客製開發另案報價 */
export const PROJECT_BANNER = {
  title: "需要 30 秒以上的品牌影片、商業實拍，或客製化系統開發？",
  rows: [
    { label: "30 秒以上品牌影片與商業實拍", text: "轉介集團影片製作品牌 DC Films，每案客製報價", cta: "前往 dcfilms.tv", href: "https://dcfilms.tv/", external: true },
    { label: "客製化 Web App、電商或自動化系統", text: "依需求專案報價", cta: "預約獨立專案諮詢", href: "/assess?type=project", external: false },
  ],
} as const;

export const FAQS = [
  {
    q: "DCParty 和 DC Films 有什麼不同？",
    a: "DCParty 專注品牌官網設計與行銷素材：官網建置與維護、活動頁、廣告與社群視覺，以及 30 秒內的社群短影音，用固定月費與固定配額交付。DC Films（dcfilms.tv）是同集團的影片製作品牌，負責 30 秒以上的品牌形象片、TVC 廣告與商業實拍，每案客製報價。需要長片時，我們會直接幫你轉介。",
  },
  {
    q: "月訂方案包含哪些？有含社群貼文代操嗎？",
    a: "月訂方案包含官網內容更新、每月網站健檢、廣告與社群視覺，以及各方案的活動頁與短影音配額。社群貼文代操的部分，貼文設計、文案與排程發布都含在月費內；不包含每日留言與私訊回覆、廣告投放操作，廣告預算則由你直接支付給 Meta、Google 等平台。Scale 與 Flagship 另含每月數據覆盤（旗艦版為雙週對焦）。",
  },
  {
    q: "網頁設計月費方案，可以直接幫我做一個新官網嗎？",
    a: "月訂方案處理的是官網上線後的內容更新、活動頁設計與每月素材，不含從零建置整個官網。還沒有官網的話，建議先單次建置（形象官網 NT$48,000 起），上線後再銜接月訂，持續維護與產出素材。",
  },
  {
    q: "企業網站製作費用大概多少？報價含稅嗎？",
    a: "依頁數與功能而定。形象官網 NT$48,000 起（5 頁以內，企劃與素材定案後 14 個工作天交初版）；進階官網 NT$88,000 起（10 頁以內，含可自行上稿的後台與全站文案，21 個工作天交初版）。兩者皆含首年主機代管、網域與 SSL，第二年起未訂閱月訂方案則代管費每年 NT$12,000；購物車金流、會員後台或客製系統另行報價。全站所有方案與專案報價皆為未稅（5% 營業稅另計）。",
  },
  {
    q: "官網維護費用怎麼算？更新「1 次」是指什麼？",
    a: "由我們建置的官網，首年主機代管、網域與 SSL 已含在建置費內；第二年起訂閱任一月訂方案（NT$15,800／月起）即持續包含；未訂閱則代管費每年 NT$12,000，含主機、網域續約、SSL、備份與安全更新，不含內容更新。單頁活動頁體驗含 3 個月主機代管，之後未轉簽月訂可付費續用，每年 NT$6,000。月訂方案的內容更新以「次」計算，1 次＝替換 1 個頁面區塊的文字、圖片或活動資訊，例如更新門診時間、換一張首頁主視覺、上架一則活動消息。新增頁面或整體版型改版不在每月配額內，會另外評估報價。",
  },
  {
    q: "為什麼價格比一般設計公司低，交期也比較快？",
    a: "我們把 AI 導入文案、設計與影片製作流程：草稿與多尺寸延展由 AI 加速產出，再由團隊人工把關品牌一致性與細節。省下的工時反映在價格與交期上，每項交付仍含固定的修改輪次。",
  },
  {
    q: "為什麼月訂需要以「季約（3 個月）」為單位？可以先試做嗎？",
    a: `網站與社群的成效通常需要 2–3 個月累積數據：第一個月建立品牌視覺語彙並上線首批素材，第 2、3 個月依實際回饋調整方向。若想先確認品質，可以先做「單頁活動頁體驗」，每個品牌都有一次特價機會：${PILOT_PRICE.first}（未稅，原價 ${PILOT_PRICE.list}），做完再決定要不要簽月訂。`,
  },
  {
    q: "當月沒用完的額度可以累計嗎？交付成品的版權歸誰？",
    a: "為維持所有合作客戶的交付品質與排程，每月配額採「當月使用完畢（不遞延）」原則，團隊會在每月初主動與你排定檔期。結清費用後，客戶取得最終交付成品於商業行銷用途之使用權（依各授權素材與 AI 工具之商用條款規範），細部智慧財產權歸屬將於正式合約中明訂。",
  },
  {
    q: "你們是台北的網站設計公司嗎？外縣市可以合作嗎？",
    a: "是，公司位於台北市松山區。15 分鐘評估以線上會議進行，網站與素材也都在線上交付，外縣市的品牌同樣可以合作。",
  },
] as const;

/** 三大引擎互動示範的產業範例（示範用品牌名，非客戶） */
export type Industry = {
  label: string;
  sample: string;
  color: string;
  light: string;
  deep: string;
  product: string;
  offer: string;
  lpTitle: string;
  lpPoints: [string, string, string];
  cta: string;
  done: string;
  /** 完成畫面的說明；沒寫就顯示「會透過 LINE 跟你確認細節」 */
  doneNote?: string;
  /** 購物型活動頁：不放表單，改放商品圖，按鈕連到既有購物網站（方案不含購物車與金流） */
  shop?: boolean;
  hooks: [string, string][];
};

export const INDUSTRIES: Record<"ecom" | "clinic" | "beauty" | "space", Industry> = {
  ecom: {
    label: "電商 D2C",
    sample: "拾栗衣著",
    color: "#B4572E",
    light: "#F6EDE6",
    deep: "#2B1B14",
    product: "亞麻襯衫",
    offer: "換季檔期 限時 85 折",
    lpTitle: "一件襯衫，撐起整週通勤",
    lpPoints: ["日本亞麻，越洗越軟", "7 天鑑賞期", "滿額免運"],
    cta: "立即選購",
    done: "前往購物網站結帳",
    doneNote: "按鈕會把客人帶到你現有的購物網站或賣場",
    shop: true,
    hooks: [
      ["痛點型", "衣櫃滿了，還是沒衣服穿？"],
      ["數字型", "1 件襯衫，搭出 5 天通勤穿搭"],
      ["情境型", "週一早上 7:40，出門前的 3 分鐘"],
    ],
  },
  clinic: {
    label: "診所",
    sample: "霽和牙醫診所",
    color: "#1F6F8B",
    light: "#E8F3F7",
    deep: "#0F2A35",
    product: "門診與線上預約",
    offer: "門診時段 一頁看清楚",
    lpTitle: "門診時間與預約，一頁完成",
    lpPoints: ["即時查看門診時段", "線上選擇醫師與時間", "LINE 回診提醒"],
    cta: "線上預約",
    done: "預約已送出",
    hooks: [
      ["資訊型", "這週末有門診嗎？一頁看清楚"],
      ["流程型", "線上預約 3 步驟，不用再打電話"],
      ["品牌型", "認識霽和：診所環境與團隊"],
    ],
  },
  beauty: {
    label: "連鎖美業",
    sample: "棠栩美學",
    color: "#B0476B",
    light: "#F8E9EF",
    deep: "#2E141F",
    product: "保濕導入療程",
    offer: "新客體驗 限量名額",
    lpTitle: "下班後的 60 分鐘，留給自己",
    lpPoints: ["療程前一對一膚況分析", "多家分店就近預約", "不推銷，不綁課"],
    cta: "預約體驗",
    done: "體驗已預約",
    hooks: [
      ["痛點型", "上妝總是卡粉？問題可能不在粉底"],
      ["數字型", "一次療程，3 個步驟看懂"],
      ["情境型", "週五晚上，終於有空好好照顧自己"],
    ],
  },
  space: {
    label: "空間設計",
    sample: "朔白設計",
    color: "#3F6B52",
    light: "#EAF1EC",
    deep: "#16241B",
    product: "老屋翻新",
    offer: "免費到府丈量",
    lpTitle: "把老房子，住成喜歡的樣子",
    lpPoints: ["3D 圖面先看再決定", "工程進度每週回報", "預算透明分項"],
    cta: "預約丈量",
    done: "丈量已預約",
    hooks: [
      ["痛點型", "30 坪老屋，採光只剩一面窗？"],
      ["數字型", "從丈量到完工，5 個階段一次看懂"],
      ["情境型", "同一個空間，三種生活提案"],
    ],
  },
};

export const INDUSTRY_ORDER = ["ecom", "clinic", "beauty", "space"] as const;
