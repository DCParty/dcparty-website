/** 首頁文案（依「官網改版規格與上稿文件 v2.1」）。改字只要改這裡。 */

export const METRICS = [
  { num: "5", unit: " 個工作天", desc: "腳本與素材定案後，單支效能短片平均初版交期" },
  { num: "3", unit: " 合 1", desc: "影片導演＋視覺設計＋網頁工程單一窗口" },
  { num: "2", unit: " 輪修正", desc: "每項交付皆含結構化修改輪次，精準對齊品牌標準" },
  { num: "固定月費", unit: "", desc: "涵蓋影像、設計與網頁三項職能，預算透明無隱藏追加" },
] as const;

export const COMPARE_HEAD = ["比較項目", "自建內部團隊（影像＋設計＋網頁）", "傳統廣告代理商／拍片公司", "DCParty × DC Films 月訂產線"] as const;

export const COMPARE_ROWS = [
  ["每月固定成本", "約 NT$150,000 以上（含薪資、法定雇主負擔與軟體費）", "單支形象片 NT$150,000 起（視覺與網頁另計）", "NT$29,800 – 88,000／月（固定預算無追加）"],
  ["啟動與交期", "招募與跨職能磨合需 1–2 個月", "詢價、腳本到拍片交件需 3–6 週", "簽約當週開工；腳本定案後 5 個工作天內交付初版"],
  ["產出整合度", "單一員工難以兼顧拍片、平面與前端工程", "影片、設計、架站各找一家，風格與節奏難統一", "單一窗口全包，從廣告影片到活動頁視覺一致"],
  ["素材測試彈性", "產能有限，難以高頻產出 A/B 測試版本", "更換開頭或受眾切角皆須重新報價", "原生支援前 3 秒 Hook 變體與月度迭代"],
] as const;

export const COMPARE_NOTE =
  "註：內部人事與外部製作費用係依台灣市場一般行情概算（含法定雇主負擔），僅供預算評估參考，實際成本依各企業薪資結構與專案規格而異。";

export const PROCESS = [
  {
    week: "WEEK 1 · KICK-OFF",
    title: "策略定案與素材繳交",
    body: "30 分鐘線上會議鎖定本月主推品項、促銷檔期與受眾痛點；確認影片腳本、視覺切角與活動頁架構，並由客戶提供產品基礎圖檔或手機實拍素片。",
  },
  {
    week: "WEEK 2 · LAUNCH",
    title: "首批上線",
    body: "腳本與素材定案後 5 個工作天內，交付首批靜態視覺、活動頁初版，以及第 1 支效能廣告短片初版，讓廣告投手即刻開跑測試。",
  },
  {
    week: "WEEK 3 · SCALE",
    title: "放量交付與定稿",
    body: "交付當月剩餘影片（含不同前 3 秒 Hook 變體）與第二批再行銷視覺，完成各項目修正並全數定稿。",
  },
  {
    week: "WEEK 4 · ITERATE",
    title: "數據覆盤與下月規劃",
    split: [
      { who: "Scale／Flagship", body: "依客戶提供之素材點擊率（CTR）與轉換數據進行月度覆盤，規劃下月高成效變體方向。" },
      { who: "Growth", body: "針對下月促銷檔期進行排程對焦，無縫銜接下一週期。" },
    ],
  },
] as const;

export type PlanRow = { label: string; value: string; note?: string };
export type Plan = {
  key: "growth" | "scale" | "flagship";
  name: string;
  fit: string;
  month: string;
  quarter: string;
  rows: PlanRow[];
  cta: string;
  recommended?: boolean;
};

export const PLANS: Plan[] = [
  {
    key: "growth",
    name: "Growth 啟動版",
    fit: "適合剛開始穩定投廣告的小型品牌",
    month: "NT$29,800",
    quarter: "NT$89,400",
    rows: [
      { label: "DC Films 效能廣告短片（15–30 秒直式）", value: "2 支／月", note: "1 支核心腳本＋1 支前 3 秒 Hook 變體" },
      { label: "DC Films 品牌形象大片（30–60 秒）", value: "可享月訂專屬價加購" },
      { label: "廣告與社群視覺", value: "8 張／月", note: "靜態廣告／貼文" },
      { label: "轉換活動頁（LP）", value: "1 頁／季", note: "每月含 1 次微調" },
      { label: "同時進行項目", value: "1 項" },
      { label: "修改與覆盤機制", value: "每項交付含 2 輪免費修正", note: "不含月度數據覆盤" },
    ],
    cta: "預約啟動評估",
  },
  {
    key: "scale",
    name: "Scale 成長版",
    fit: "適合每月有檔期、需持續測素材的品牌",
    month: "NT$49,800",
    quarter: "NT$149,400",
    rows: [
      { label: "DC Films 效能廣告短片（15–30 秒直式）", value: "4 支／月", note: "2 支核心腳本＋2 支前 3 秒 Hook 變體" },
      { label: "DC Films 品牌形象大片（30–60 秒）", value: "可享月訂專屬價加購" },
      { label: "廣告與社群視覺", value: "16 張／月", note: "含輪播／限動" },
      { label: "轉換活動頁（LP）", value: "1 頁／月", note: "高轉換活動頁" },
      { label: "同時進行項目", value: "2 項", note: "影片與視覺同步推進" },
      { label: "修改與覆盤機制", value: "每項交付含 2 輪免費修正", note: "＋月度素材數據覆盤" },
    ],
    cta: "預約 Scale 方案諮詢",
    recommended: true,
  },
  {
    key: "flagship",
    name: "Flagship 旗艦版",
    fit: "適合多品項電商、連鎖品牌與出海企業",
    month: "NT$88,000",
    quarter: "NT$264,000",
    rows: [
      { label: "DC Films 效能廣告短片（15–30 秒直式）", value: "4 支／月", note: "2 支核心腳本＋2 支前 3 秒 Hook 變體" },
      { label: "DC Films 品牌形象大片（30–60 秒）", value: "1 支／月", note: "含商業分鏡、精細調色與專屬配樂；當月無需求可折抵 4 支短片或 1 頁 LP" },
      { label: "廣告與社群視覺", value: "30 張／月", note: "＋品牌視覺延展" },
      { label: "轉換活動頁（LP）", value: "2 頁／月", note: "＋A/B 測試改版" },
      { label: "同時進行項目", value: "3 項", note: "專屬專案窗口" },
      { label: "修改與覆盤機制", value: "每項交付含 3 輪免費修正", note: "＋雙週策略對焦與數據覆盤" },
    ],
    cta: "洽詢企業客製產線",
  },
];

/** 方案配對小測驗：每個選項對應「公開配額能涵蓋它的最低方案」 */
export const FINDER = [
  { key: "video", label: "每月效能廣告短片", opts: [["1–2 支", 0], ["3–4 支", 1]] },
  { key: "visual", label: "每月廣告與社群視覺", opts: [["8 張以內", 0], ["9–16 張", 1], ["17–30 張", 2]] },
  { key: "lp", label: "轉換活動頁", opts: [["每季 1 頁", 0], ["每月 1 頁", 1], ["每月 2 頁", 2]] },
  { key: "hero", label: "品牌形象大片（30–60 秒）", opts: [["不需要", 0], ["檔期加購", 0], ["每月都要", 2]] },
] as const;

export const UNIT_NOTE =
  "1 項交付單位＝1 支核心腳本短片（含其 Hook 變體）、1 批同主題靜態視覺（4–8 張）、或 1 頁轉換活動頁。每項修正以 2 輪為限（旗艦版 3 輪），細節依正式合約約定。";

/** 定價頁下方「單次買斷／加購專案」兩張卡片 */
export type OneTimeCard = {
  key: "website" | "project";
  badge: string;
  name: string;
  price: string;
  priceNote?: string;
  lead: string;
  items: { title?: string; text: string }[];
  note?: string;
  cta: string;
  href: string;
  primary: boolean;
};

export const ONE_TIME_HEAD = "還不需要月訂產線？我們也提供單次買斷專案";

export const ONE_TIME: OneTimeCard[] = [
  {
    key: "website",
    badge: "單次買斷",
    name: "品牌形象官網建置套裝",
    price: "NT$48,000 起",
    priceNote: "單次買斷，不含月費",
    lead: "適合剛起步、或需要全面翻新品牌門面與預約體驗的商家與診所。",
    items: [
      { text: "最多 5 頁響應式品牌官網（首頁、品牌介紹、服務／產品、案例展示、聯絡與預約頁）" },
      { text: "行動裝置優先排版、基礎 SEO 設定、GA4 與 Meta Pixel 埋設" },
      { text: "預約表單或 LINE 官方帳號導流串接" },
      { text: "企劃與素材定案後 14 個工作天內交付初版，含 2 輪結構化修正" },
    ],
    note: "不含購物車金流、會員後台或客製化系統開發；網域與主機費用由客戶自有帳號負擔，團隊協助開通上線。",
    cta: "預約官網建置評估",
    href: "/assess?type=website",
    primary: true,
  },
  {
    key: "project",
    badge: "專案報價",
    name: "電影級形象大片加購／客製系統開發",
    price: "依規格專案報價",
    lead: "適合大檔期影音曝光，或有複雜功能開發需求的企業。",
    items: [
      { title: "品牌形象大片（Hero Film）", text: "30–60 秒電影級 AI 商業廣告（月訂客戶享專屬加購價 NT$35,000 – 60,000／支）" },
      { title: "客製化開發", text: "複雜電商系統、Web App、自動化流程串接與品牌視覺識別系統（CIS）" },
    ],
    cta: "預約獨立專案諮詢",
    href: "/assess?type=project",
    primary: false,
  },
];

export const SWAP_NOTE =
  "每月 1 支品牌形象大片若當月無需求，可於第 1 週 Kick-off 時申請折抵為 4 支效能廣告短片或 1 頁轉換活動頁（仍採當月用畢、不跨月遞延）。";

export const FAQS = [
  {
    q: "月訂方案的「效能廣告短片」和「品牌形象大片」有什麼差別？",
    a: "兩者的商業目的與製作規格不同。「效能廣告短片（Performance Ads）」專為 Meta、TikTok、Reels 投廣設計，著重前 3 秒吸睛破題與行動呼籲，透過 AI 情境生成結合產品實拍素材混剪，達成腳本與素材定案後 5 個工作天內交付初版；「品牌形象大片（Hero Film）」則屬於 30–60 秒電影級規格，包含深度商業分鏡、高度角色與產品一致性控制、專屬配樂與精細調色，適合用於官網門面、新品首發或大型檔期曝光。",
  },
  {
    q: "為什麼 Scale 方案的 4 支效能短片設計為「2 支核心腳本＋2 支 Hook 變體」？",
    a: "在數位廣告投放中，影片的前 3 秒（Hook）對點擊率（CTR）與單次點擊成本（CPC）影響最大。將每支核心腳本延伸出不同的開頭鉤子，能讓你的廣告投手用最精準的變數進行 A/B 測試，快速篩選出最省廣告費的切角。",
  },
  {
    q: "製作 AI 廣告短片時，我們需要提供什麼素材？",
    a: "我們以高度還原產品外觀、Logo 與品牌細節為目標，因此會請你於每月第 1 週提供現有的「產品高清去背圖、商品照，或簡單的手機實拍素片」。DC Films 團隊會以此為基礎，利用 AI 擴展商業場景、特效轉場、人聲配音與動態字卡，既能省去昂貴的租棚與外拍成本，又能維持高品牌還原度。",
  },
  {
    q: "為什麼需要以「季約（3 個月）」為單位？",
    a: "廣告素材的測試與優化通常需要 2–3 個月的數據累積。第一個月我們會建立品牌視覺語彙並上線首批影片與活動頁；第 2、3 個月則依據實際市場回饋調整素材方向，以 90 天為週期，逐步累積數據並持續優化產線效益。",
  },
  {
    q: "這個方案包含廣告代操或數據覆盤嗎？",
    a: "本方案不包含廣告代操（下廣告），我們專注於提供高轉換率的創意素材，讓你現有的內部行銷人員或廣告投手能專心優化出價與受眾。Scale 與 Flagship 方案包含每月底一次「素材成效數據覆盤」，依據你提供的點擊率與轉換數據規劃下月優化腳本；Growth 方案則採輕量化執行，於每月初 Kick-off 時依你指定的檔期方向直接排程製作。",
  },
  {
    q: "當月沒用完的額度可以累計嗎？版權歸誰？",
    a: "為維持所有合作客戶的交付品質與產線排程，每月配額採「當月使用完畢（不遞延）」原則，團隊會在每月初主動與你排定檔期。旗艦版的品牌形象大片若當月無需求，可於第 1 週 Kick-off 時申請折抵為 4 支效能廣告短片或 1 頁轉換活動頁。結清費用後，客戶取得最終交付成品於商業行銷用途之使用權（依各授權素材與 AI 工具之商用條款規範），細部智慧財產權歸屬以正式合約為準。",
  },
  {
    q: "我們還沒有官網，可以直接找你們做網站嗎？",
    a: "可以。我們提供單次買斷的「品牌形象官網建置套裝（NT$48,000 起，含 5 頁以內響應式設計、預約導流與追蹤碼埋設）」，企劃與素材定案後 14 個工作天內交付初版。待官網上線後，若需要持續投放廣告與產出短影音素材，可隨時無縫銜接我們的 AI 行銷月訂產線。",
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
    done: "訂單已成立",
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
