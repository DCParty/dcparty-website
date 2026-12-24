/**
 * 15 分鐘評估表單的題目與分流規則。前端（顯示預約或分流頁）與 /api/assess（寫入名單標記）共用，
 * 兩邊判斷一定一致。
 */

import { CASE_OFFER, CASE_OFFER_LIMIT, CASE_OFFER_ON } from "./offer";

export const BUDGETS = [
  { id: "opt_1", label: "尚未開始投放廣告" },
  { id: "opt_2", label: "NT$50,000 以下" },
  { id: "opt_3", label: "NT$50,000 – NT$100,000" },
  { id: "opt_4", label: "NT$100,000 – NT$200,000" },
  { id: "opt_5", label: "NT$200,000 – NT$500,000" },
  { id: "opt_6", label: "NT$500,000 以上" },
] as const;

export const PAINS = [
  { id: "pain_1", label: "官網太舊或很久沒更新，客人看了不放心" },
  { id: "pain_2", label: "社群與廣告素材做不完，沒人力持續產出新圖與文案" },
  { id: "pain_3", label: "廣告有點擊，但導進網站／活動頁後的轉換率太低" },
  { id: "pain_4", label: "內部沒有專職設計與網頁人員，想用固定月費取代自建團隊成本" },
] as const;

/** 顯示順序：A → B → D → C（tag 是畫面上的選項代號；id 是後端分流代碼，沿用不改） */
export const TIERS = [
  { id: "tier_A", tag: "A", label: "符合月訂預算，預計評估 Starter（15.8k）、Growth（29.8k）或 Scale（49.8k）季約方案" },
  { id: "tier_B", tag: "B", label: "預算充足，想了解 Flagship（88k）旗艦方案或大規模合作" },
  { id: "tier_D", tag: "C", label: "我想洽詢單次方案：官網建置（48k／88k 起）、單頁活動頁體驗（18.8k），或客製專案" },
  { id: "tier_C", tag: "D", label: "目前預算低於上述門檻，僅想先了解案例或小額合作" },
] as const;

export const TIMINGS = [
  { id: "time_1", label: "越快越好（2 週內有檔期或廣告需求）" },
  { id: "time_2", label: "1 個月內" },
  { id: "time_3", label: "2–3 個月後" },
  { id: "time_4", label: "目前僅先蒐集資料了解" },
] as const;

export type BudgetId = (typeof BUDGETS)[number]["id"];
export type PainId = (typeof PAINS)[number]["id"];
export type TierId = (typeof TIERS)[number]["id"];
export type TimingId = (typeof TIMINGS)[number]["id"];

export type LeadLevel = "S" | "A" | "B" | "C" | "D";

/**
 * 從定價頁哪個按鈕進入：形象官網（website）、進階官網（website_pro）、單頁活動頁體驗（pilot）或獨立專案（project）。
 * 另有活動頁案例合作價（pilot_case），名額控制在 lib/offer.ts。
 * pilot 沿用舊網址參數，避免已分享出去的 ?type=pilot 連結失效。
 */
export const LEAD_SOURCES = ["website", "website_pro", "pilot", "pilot_case", "project"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

/** 解析網址或送出內容裡的項目；案例合作價額滿後，pilot_case 一律當作一般體驗方案 */
export function parseLeadSource(v: unknown): LeadSource | undefined {
  const s = LEAD_SOURCES.find((x) => x === v);
  return s === "pilot_case" && !CASE_OFFER_ON ? "pilot" : s;
}

/** ?from= 參數：從哪個服務頁進入評估表單（首頁定價區不帶）。只寫進名單備註，不影響分級 */
export const LEAD_PAGES = ["landing-page"] as const;
export type LeadPage = (typeof LEAD_PAGES)[number];
export const LEAD_PAGE_LABELS: Record<LeadPage, string> = { "landing-page": "活動頁設計服務頁（/landing-page）" };

/** 選了「單次方案」後的追問：想洽詢哪一種。從定價頁按鈕進來時已預選；直接開 /assess 的人在這裡選，名單才分得對 */
export const ONE_TIME_OPTIONS: { id: LeadSource; label: string }[] = [
  { id: "website", label: "形象官網（NT$48,000 起，5 頁以內）" },
  { id: "website_pro", label: "進階官網（NT$88,000 起，10 頁以內＋自行上稿後台）" },
  { id: "pilot", label: "單頁活動頁體驗（NT$18,800，每品牌限購一次）" },
  ...(CASE_OFFER_ON ? [{ id: "pilot_case" as const, label: `單頁活動頁・案例合作價（${CASE_OFFER.price}，${CASE_OFFER_LIMIT}，願意公開作品與成效）` }] : []),
  { id: "project", label: "客製系統、Web App 或其他專案（另行報價）" },
];

export type LeadRoute = {
  level: LeadLevel;
  /** 後端名單標記，寫進 Notion 與通知 */
  tag: "[S級熱單]" | "[A級合格名單]" | "[B級待評估名單]" | "[低預算分流]" | "[官網建置詢價]" | "[活動頁體驗詢價]" | "[獨立專案詢價]";
  /** 是否顯示 Calendly 預約 */
  showCalendar: boolean;
  /** 是否立即推播業務（24 小時內優先聯繫） */
  priority: boolean;
};

const HIGH_BUDGETS: readonly BudgetId[] = ["opt_4", "opt_5", "opt_6"];
const LOW_BUDGETS: readonly BudgetId[] = ["opt_1", "opt_2"];
const SOON: readonly TimingId[] = ["time_1", "time_2"];

/**
 * 分流規則（規格書 v2.0）：
 * - tier_D ＋ 項目選 website／website_pro → [官網建置詢價]，顯示預約
 * - tier_D ＋ 項目選 pilot／pilot_case → [活動頁體驗詢價]，顯示預約
 * - tier_D ＋ 項目選 project（或沒帶項目）→ [獨立專案詢價]，顯示預約
 * - tier_C → [低預算分流]，不顯示預約
 * - tier_A／B ＋ opt_1／opt_2 → [B級待評估名單]，仍顯示預約
 * - tier_A／B ＋ opt_4–6 ＋ time_1／2 → [S級熱單]，顯示預約並立即推播
 * - 其他 tier_A／B → [A級合格名單]，顯示預約
 */
export function routeLead(input: { tier: TierId; budget: BudgetId; timing: TimingId; source?: LeadSource }): LeadRoute {
  if (input.tier === "tier_D") {
    const tag = input.source === "website" || input.source === "website_pro" ? "[官網建置詢價]" : input.source === "pilot" || input.source === "pilot_case" ? "[活動頁體驗詢價]" : "[獨立專案詢價]";
    return { level: "D", tag, showCalendar: true, priority: false };
  }
  if (input.tier === "tier_C") return { level: "C", tag: "[低預算分流]", showCalendar: false, priority: false };
  if (LOW_BUDGETS.includes(input.budget)) return { level: "B", tag: "[B級待評估名單]", showCalendar: true, priority: false };
  if (HIGH_BUDGETS.includes(input.budget) && SOON.includes(input.timing)) {
    return { level: "S", tag: "[S級熱單]", showCalendar: true, priority: true };
  }
  return { level: "A", tag: "[A級合格名單]", showCalendar: true, priority: false };
}

export const isBudgetId = (v: unknown): v is BudgetId => BUDGETS.some((o) => o.id === v);
export const isPainId = (v: unknown): v is PainId => PAINS.some((o) => o.id === v);
export const isTierId = (v: unknown): v is TierId => TIERS.some((o) => o.id === v);
export const isTimingId = (v: unknown): v is TimingId => TIMINGS.some((o) => o.id === v);

export const labelOf = <T extends { id: string; label: string }>(list: readonly T[], id: string) =>
  list.find((o) => o.id === id)?.label ?? id;

export const PLAN_PARAMS = ["starter", "growth", "scale", "flagship"] as const;
export type PlanParam = (typeof PLAN_PARAMS)[number];
export const PLAN_LABELS: Record<PlanParam, string> = {
  starter: "Starter 入門版",
  growth: "Growth 啟動版",
  scale: "Scale 成長版",
  flagship: "Flagship 旗艦版",
};
