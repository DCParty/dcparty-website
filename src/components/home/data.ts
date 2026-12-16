/** 首頁文案（依「官網改版最終規格書 工程師交付版 v2.0」）。改字只要改這裡。 */

export const METRICS = [
  { num: "5", unit: " 個工作天", desc: "腳本與素材定案後，單支效能短片平均初版交期" },
  { num: "3", unit: " 合 1", desc: "影像導演＋視覺設計＋網頁工程單一窗口" },
  { num: "2", unit: " 輪修正", desc: "每項交付皆含結構化修改輪次（旗艦版 3 輪）" },
  { num: "固定月費", unit: "", desc: "單一月費涵蓋短影音、設計與活動頁，預算透明無追加" },
] as const;

/** 信任區：集團背書（合規寫法，不把 DC Films 客戶當成 DCParty 客戶） */
export const TRUST_TITLE = "為重視轉換與品牌質感的商業團隊打造";
export const TRUST_BACKING = "母品牌 DC Films 擁有 15 年一線商業廣告實拍與後期底蘊，DCParty 將商業導演標準導入 AI 數位產線。";

export const COMPARE_HEAD = ["比較項目", "自建內部團隊（影像＋設計＋網頁）", "傳統廣告代理商／拍片公司", "DCParty 月訂產線"] as const;

export const COMPARE_ROWS = [
  ["每月固定成本", "約 NT$150,000 以上（含薪資、法定雇主負擔與軟體費）", "單支廣告片 NT$150,000 起（視覺與網頁另計）", "NT$29,800 – 88,000／月（未稅，固定預算無追加）"],
  ["啟動與交期", "招募與跨職能磨合需 1–2 個月", "詢價、腳本到拍片交件需 3–6 週", "簽約當週開工；腳本與素材定案後 5 個工作天交付初版"],
  ["產出整合度", "單一員工難以兼顧拍片、平面與前端工程", "影片、設計、架站各找一家，風格難統一", "單一窗口全包，從廣告短片到活動頁視覺一致"],
  ["素材測試彈性", "產能有限，難以高頻產出 A/B 測試版本", "更換開頭或受眾切角皆須重新報價", "原生支援前 3 秒 Hook 變體與月度迭代"],
] as const;

export const COMPARE_NOTE =
  "註：內部人事與外部製作費用係依台灣市場一般行情概算（含法定雇主負擔），僅供預算評估參考，實際成本依各企業薪資結構與專案規格而異。";

export const PROCESS = [
  {
    week: "第 1 週 · KICK-OFF",
    title: "策略定案與素材繳交",
    body: "30 分鐘 Kick-off 鎖定本月腳本、視覺切角與活動頁架構；客戶提供產品基礎圖檔或手機實拍素片。",
  },
  {
    week: "第 2 週 · LAUNCH",
    title: "首批上線",
    body: "腳本與素材定案後 5 個工作天內，交付首批靜態視覺、活動頁初版，以及第 1 支效能廣告短片初版，讓廣告即刻開跑測試。",
  },
  {
    week: "第 3 週 · SCALE",
    title: "放量交付與全數定稿",
    body: "交付當月剩餘效能短片（含前 3 秒 Hook 變體）與第二批再行銷視覺，完成結構化修改並定稿。",
  },
  {
    week: "第 4 週 · ITERATE",
    title: "數據覆盤與下月規劃",
    split: [
      { who: "Scale／Flagship", body: "依回傳之點擊與轉換數據進行覆盤，規劃下月變體。" },
      { who: "Growth", body: "對焦下月檔期排程。" },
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
      { label: "效能廣告短片（15–30 秒直式投廣）", value: "2 支／月", note: "1 核心腳本＋1 Hook 變體" },
      { label: "廣告與社群視覺", value: "8 張／月", note: "靜態廣告／貼文" },
      { label: "轉換活動頁（LP）", value: "1 頁／季", note: "每月含 1 次微調" },
      { label: "同時進行項目", value: "1 項" },
      { label: "修改與覆盤機制", value: "每項含 2 輪免費修正", note: "不含月度數據覆盤" },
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
      { label: "效能廣告短片（15–30 秒直式投廣）", value: "4 支／月", note: "2 核心腳本＋2 Hook 變體" },
      { label: "廣告與社群視覺", value: "16 張／月", note: "含輪播／限動" },
      { label: "轉換活動頁（LP）", value: "1 頁／月", note: "高轉換活動頁" },
      { label: "同時進行項目", value: "2 項", note: "影片與視覺同步推進" },
      { label: "修改與覆盤機制", value: "每項含 2 輪免費修正", note: "＋月度素材數據覆盤" },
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
      { label: "效能廣告短片（15–30 秒直式投廣）", value: "8 支／月", note: "4 核心腳本＋4 Hook 變體" },
      { label: "廣告與社群視覺", value: "30 張／月", note: "＋品牌視覺延展" },
      { label: "轉換活動頁（LP）", value: "2 頁／月", note: "＋A/B 測試改版" },
      { label: "同時進行項目", value: "3 項", note: "專屬專案窗口" },
      { label: "修改與覆盤機制", value: "每項含 3 輪免費修正", note: "＋雙週策略對焦與數據覆盤" },
    ],
    cta: "洽詢企業客製產線",
  },
];

/** 方案配對小測驗：每個選項對應「公開配額能涵蓋它的最低方案」 */
export const FINDER = [
  { key: "video", label: "每月效能廣告短片", opts: [["1–2 支", 0], ["3–4 支", 1], ["5–8 支", 2]] },
  { key: "visual", label: "每月廣告與社群視覺", opts: [["8 張以內", 0], ["9–16 張", 1], ["17–30 張", 2]] },
  { key: "lp", label: "轉換活動頁", opts: [["每季 1 頁", 0], ["每月 1 頁", 1], ["每月 2 頁", 2]] },
] as const;

export const PRICING_SUB = "選擇符合你目前廣告規模的月度產線。所有月訂方案皆採季約制（3 個月起），以下報價皆為未稅（5% 營業稅另計）。";

export const PRICING_NOTES = [
  "註 1：以上所有方案價格皆為未稅（5% 營業稅另計）。",
  "註 2：1 項交付單位 ＝ 1 支核心腳本短片（含其 Hook 變體）、1 批同主題靜態視覺（4–8 張）、或 1 頁轉換活動頁。每月配額採當月使用完畢、不跨月遞延原則。",
] as const;

/** 定價區下方「單次買斷／首次體驗」兩張卡片 */
export type OneTimeCard = {
  key: "website" | "pilot";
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

export const ONE_TIME_HEAD = "還不需要月訂產線？我們也提供單次買斷與首次體驗方案";

export const ONE_TIME: OneTimeCard[] = [
  {
    key: "website",
    badge: "單次買斷",
    name: "品牌形象官網建置套裝",
    price: "NT$48,000 起",
    priceNote: "未稅，不含月費",
    lead: "適合剛起步、或需要全面翻新品牌門面與預約體驗的商家與診所。",
    items: [
      { text: "最多 5 頁響應式品牌官網（首頁、品牌介紹、服務／產品、案例展示、聯絡與預約頁）" },
      { text: "行動裝置優先排版、基礎 SEO 設定、GA4 與 Meta Pixel 埋設" },
      { text: "預約表單或 LINE 官方帳號導流串接" },
      { text: "企劃與素材定案後 14 個工作天內交付初版，含 2 輪結構化修正" },
    ],
    note: "不含購物車金流、會員後台或客製系統開發；網域與主機由客戶自有帳號負擔，團隊協助開通上線。",
    cta: "預約官網建置評估",
    href: "/assess?type=website",
    primary: false,
  },
  {
    key: "pilot",
    badge: "首次體驗・限購一次",
    name: "AI 效能短片首次體驗包",
    price: "單支 NT$12,800 ｜ 三支體驗包 NT$32,000",
    priceNote: "未稅，不綁約",
    lead: "給想先實測 AI 廣告短片點擊成效、尚未決定簽季約的品牌。",
    items: [
      { text: "15–30 秒直式 AI 效能廣告短片（含 1 版腳本規劃＋2 輪結構化修正）" },
      { text: "腳本與產品素材定案後 5 個工作天內交付初版" },
      { title: "季約折抵優惠", text: "結案後 30 天內轉簽任一月訂季約，可折抵首月月費 NT$5,000" },
    ],
    note: "每品牌限購一次，不可重複加購。",
    cta: "預約 AI 短片體驗",
    href: "/assess?type=pilot",
    primary: true,
  },
];

/** 定價區底部：30 秒以上品牌片與客製開發的分流橫幅 */
export const PROJECT_BANNER = {
  title: "需要 30 秒以上「品牌形象主片／週年大片／商業實拍」，或客製化系統開發？",
  rows: [
    { label: "30 秒以上品牌主片與實拍廣告", text: "由集團母品牌 DC Films 專案承接", cta: "前往 dcfilms.tv", href: "https://dcfilms.tv/", external: true },
    { label: "客製化 Web App、複雜電商或自動化系統", text: "依需求專案報價", cta: "預約獨立專案諮詢", href: "/assess?type=project", external: false },
  ],
} as const;

export const FAQS = [
  {
    q: "DCParty 和母品牌 DC Films 的服務有什麼差別？",
    a: "DC Films（dcfilms.tv）擁有 15 年一線商業實拍與動畫特效底蘊，專責 30 秒以上的品牌形象主片、週年大片、TVC 廣告與商業攝影（每案客製報價）；DCParty 則承襲同一導演團隊的視覺標準，專注於 30 秒以內的 AI 效能廣告短片、廣告視覺、轉換活動頁與品牌官網建置，以固定規格與快速交期滿足日常投廣與數位門面需求。",
  },
  {
    q: "為什麼月訂方案的效能短片會設計成「核心腳本＋前 3 秒 Hook 變體」？",
    a: "在數位廣告投放中，影片的前 3 秒（Hook）對點擊率（CTR）與單次點擊成本（CPC）影響最大。將每支核心腳本延伸出不同的開頭鉤子，能讓你的廣告投手用精準變數進行 A/B 測試，快速篩選出更省廣告費的切角。",
  },
  {
    q: "製作 AI 廣告短片時，我們需要提供什麼素材？",
    a: "以高度還原產品外觀、Logo 與品牌細節為目標，我們會請你於每月第 1 週（或體驗包開工前）提供現有的「產品高清去背圖、商品照，或簡單的手機實拍素片」。團隊會以此為基礎，利用 AI 擴展商業場景、特效轉場、人聲配音與動態字卡，在省去昂貴租棚成本的同時維持高品牌還原度。",
  },
  {
    q: "為什麼月訂方案需要以「季約（3 個月）」為單位？可以先試做看看嗎？",
    a: "廣告素材的測試與優化通常需要 2–3 個月的數據累積。第一個月建立品牌視覺語彙並上線首批影片與活動頁；第 2、3 個月依據實際市場回饋持續調整方向，以 90 天為週期逐步累積數據並持續優化產線效益。若希望先測試單次品質，歡迎先選購「AI 效能短片首次體驗包（NT$12,800 起）」，結案 30 天內轉季約還可折抵首月 NT$5,000。",
  },
  {
    q: "這個方案包含廣告代操或數據覆盤嗎？",
    a: "本方案不包含廣告代操（下廣告），我們專注於提供高轉換率的創意素材，讓你現有的內部行銷人員或廣告投手能專心優化出價與受眾。Scale 與 Flagship 方案包含每月底一次「素材成效數據覆盤」（旗艦版為雙週對焦），依據你提供的點擊與轉換數據規劃下月優化腳本；Growth 方案則採輕量化執行，於每月初 Kick-off 時依你指定的檔期方向直接排程製作。",
  },
  {
    q: "當月沒用完的額度可以累計嗎？交付成品的版權歸誰？",
    a: "為維持所有合作客戶的交付品質與產線排程，每月配額採「當月使用完畢（不遞延）」原則，團隊會在每月初主動與你排定檔期。結清費用後，客戶取得最終交付成品於商業行銷用途之使用權（依各授權素材與 AI 工具之商用條款規範），細部智慧財產權歸屬將於正式合約中明訂。",
  },
  {
    q: "我們還沒有官網，可以直接找你們做網站嗎？報價是否含稅？",
    a: "可以。我們提供單次買斷的「品牌形象官網建置套裝（NT$48,000 起，未稅，含 5 頁以內響應式設計、預約導流與追蹤碼埋設）」，企劃與素材定案後 14 個工作天內交付初版。全站所有方案與專案報價皆為未稅（5% 營業稅另計）。",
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
