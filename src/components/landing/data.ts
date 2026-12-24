import { CASE_OFFER, CASE_OFFER_LIMIT, CASE_OFFER_ON } from "@/lib/offer";
import type { LpPart } from "@/components/home/EnginesDemo";

/**
 * 活動頁設計服務頁（/landing-page）文案。
 * 價格、方案配額與體驗方案內容讀取 components/home/data.ts，這裡只寫這一頁獨有的說明。
 */

const FROM = "from=landing-page";
export const PILOT_HREF = `/assess?type=pilot&${FROM}`;
export const CASE_HREF = `/assess?type=pilot_case&${FROM}`;
export const planHref = (plan: string) => `/assess?plan=${plan}&${FROM}`;

export const LANDING_META = {
  title: "活動頁設計｜Landing Page 一頁式網站製作",
  description:
    "活動頁設計（Landing Page、一頁式網站）NT$18,800，未稅不綁約：含轉換文案、行動版設計、預約表單或 LINE 導流、GA4 與 Meta Pixel 埋設，素材定案後 7 個工作天交初版。",
  path: "/landing-page",
} as const;

export const LANDING_HERO = {
  eyebrow: "活動頁・Landing Page・一頁式網站",
  sub: "廣告講的是檔期優惠，點進來卻是官網首頁，客人得自己找優惠在哪。活動頁只做一件事：把廣告講的內容接下去，帶客人預約、加 LINE，或前往你的購物網站下單。",
  facts: ["首次體驗 NT$18,800（未稅）", ...(CASE_OFFER_ON ? [`案例合作價 ${CASE_OFFER.price}（${CASE_OFFER_LIMIT}）`] : []), "素材定案後 7 個工作天交初版", "含 2 輪修正"],
} as const;

export const VS_ROWS = [
  ["目的", "讓人完成一個動作：預約、加 LINE 或購買", "讓人認識品牌，查到需要的資訊"],
  ["內容", "一檔活動、一項產品或一個服務", "品牌、全部服務、案例與聯絡方式"],
  ["客人來源", "廣告、社群貼文、LINE 推播", "搜尋、口碑介紹、社群簡介連結"],
  ["使用期間", "檔期或產品期間，結束後下架或換下一檔", "長期使用，持續更新"],
  ["未稅費用", "首次 NT$18,800", "NT$48,000 起"],
] as const;

export const WHICH_FIRST = [
  { when: "廣告有點擊，詢問卻很少", then: "先做活動頁。讓同一筆廣告費落在對的頁面，再看數字有沒有改善。" },
  { when: "客人會先搜尋你的品牌再決定", then: "先做官網。搜尋不到、或看起來很久沒更新，活動頁救不了信任感。" },
  { when: "還沒有廣告，社群也沒有流量", then: "先別做活動頁。頁面不會自己帶來人，把預算放在官網或社群素材比較實際。" },
] as const;

export const PARTS: { id: LpPart; title: string; body: string }[] = [
  { id: "offer", title: "優惠與標題", body: "第一眼就重複廣告講的那句話，讓人確定自己沒點錯。" },
  { id: "points", title: "三個理由", body: "挑客人決定前最在意的三件事，寫具體內容，不堆形容詞。" },
  { id: "form", title: "表單", body: "只留聯絡需要的欄位，其他細節等聯絡上再問。" },
  { id: "cta", title: "主要按鈕", body: "一頁只有一個主要動作，按鈕直接寫出按下去會發生什麼事。" },
  { id: "line", title: "第二條路", body: "不想填表的人，可以加 LINE 官方帳號繼續問。" },
];

export const YOU_PREPARE = ["活動內容、優惠條件與起訖日期", "產品照片，或手機實拍的素材", "品牌 Logo", "收預約的信箱，或 LINE 官方帳號"] as const;

export const NOT_INCLUDED = [
  { what: "廣告投放操作與廣告預算", instead: "追蹤碼會埋好，你或你的廣告代理商可以直接接手投放。" },
  { what: "購物車與線上金流", instead: "按鈕可以連到你現有的購物網站或賣場；需要在頁面內結帳，屬客製專案另行報價。" },
  { what: "商業攝影與 30 秒以上影片", instead: "需要拍攝時，轉介同集團的 DC Films，另案報價。" },
  { what: "結案後的改版", instead: "月訂方案從 Growth 起包含活動頁配額，換檔期可以再做新的一頁。" },
] as const;

/** 案例合作價條件（名額與價格在 lib/offer.ts） */
export const CASE_TERMS = [
  { title: "公開什麼", body: "頁面畫面、品牌名稱，以及上線後的瀏覽、按鈕點擊與表單送出數。不含你的客人個資。" },
  { title: "用在哪裡", body: "DCParty 官網的案例介紹與提案簡報。公開前，內容會先給你確認。" },
  { title: "不能併用", body: `不與轉簽季約折抵 NT$5,000 併用。名額額滿後恢復 ${CASE_OFFER.listPrice}。` },
] as const;

export const LANDING_FAQS: { q: string; a: string }[] = [
  {
    q: "活動頁設計費用大概多少？",
    a: "我們的「單頁活動頁體驗」是 NT$18,800（未稅，每品牌限購一次），含文案、設計、表單或 LINE 導流、追蹤碼與 3 個月主機代管。市場行情可以參考 PRO360 平台 2024–2026 年的報價統計：一頁式網頁約 NT$10,000–50,000，差別多半在客製程度與是否串接金流。比價時記得確認文案、追蹤碼、主機與修改次數有沒有包含在內。",
  },
  ...(CASE_OFFER_ON
    ? [
        {
          q: `案例合作價 ${CASE_OFFER.price} 和一般體驗方案差在哪？`,
          a: `製作內容、交期與修正次數完全相同。差別是參加案例合作價的品牌，同意我們公開頁面畫面、品牌名稱與上線後的成效數據（不含客人個資），公開前會先給你確認。${CASE_OFFER_LIMIT}，不與轉簽季約折抵 NT$5,000 併用。不方便公開的話，選一般體驗方案即可。`,
        },
      ]
    : []),
  {
    q: "活動頁、Landing Page、一頁式網站有什麼不同？",
    a: "活動頁和 Landing Page（到達頁）指的是同一種頁面：承接廣告或社群流量，讓人完成一個動作。一頁式網站泛指只有一頁的網站，有些商家會長期當作官網，有些則是含購物車的一頁式購物網站。這個服務做的是活動頁，不含購物車與金流。",
  },
  {
    q: "還沒有官網，可以只做活動頁嗎？",
    a: "可以，活動頁能獨立運作，不需要先有官網。不過客人如果習慣先搜尋品牌再決定，建議先建置形象官網（NT$48,000 起），或把兩件事一起規劃。",
  },
  {
    q: "多久可以上線？檔期前多久要開始？",
    a: "素材定案後 7 個工作天內交付初版，再加上 2 輪修正與上線前測試。建議檔期開始前 3 週把素材定案，時間比較充裕。",
  },
  {
    q: "活動結束後，頁面會怎麼處理？",
    a: "費用已含 3 個月主機代管與 SSL。之後轉簽任一月訂方案即持續包含；沒有轉簽也可以付費續用，每年 NT$6,000；不需要保留就下架，不會自動扣款。",
  },
  {
    q: "體驗方案只能買一次，之後還想再做怎麼辦？",
    a: "體驗方案每品牌限購一次。之後有固定檔期，可以選含活動頁配額的月訂方案：Growth 每季 1 頁、Scale 每月 1 頁、Flagship 每月 2 頁。結案後 30 天內轉簽任一月訂季約，可折抵首月月費 NT$5,000。",
  },
  {
    q: "你們會幫忙投放廣告嗎？",
    a: "不含廣告投放操作，廣告預算也由你直接付給 Meta、Google 等平台。我們會把 GA4 與 Meta Pixel 埋好，讓你看得到有多少人按下按鈕、送出表單。需要廣告圖或短影音時，月訂方案有固定配額。",
  },
];
