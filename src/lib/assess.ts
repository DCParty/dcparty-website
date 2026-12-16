/**
 * 15 分鐘評估表單的題目與分流規則。前端（顯示預約或分流頁）與 /api/assess（寫入名單標記）共用，
 * 兩邊判斷一定一致。
 */

export const BUDGETS = [
  { id: "opt_1", label: "尚未開始投放廣告" },
  { id: "opt_2", label: "NT$50,000 以下" },
  { id: "opt_3", label: "NT$50,000 – NT$100,000" },
  { id: "opt_4", label: "NT$100,000 – NT$200,000" },
  { id: "opt_5", label: "NT$200,000 – NT$500,000" },
  { id: "opt_6", label: "NT$500,000 以上" },
] as const;

export const PAINS = [
  { id: "pain_1", label: "廣告素材很快就疲乏，沒人力持續產出新影片／新圖" },
  { id: "pain_2", label: "傳統拍片報價太貴、交期太長，趕不上促銷檔期" },
  { id: "pain_3", label: "廣告有點擊，但導進網站／活動頁後的轉換率太低" },
  { id: "pain_4", label: "內部沒有專職設計與剪輯，想用固定月費取代自建團隊成本" },
] as const;

export const TIERS = [
  { id: "tier_A", tag: "A", label: "符合，預計評估 NT$29,800 – NT$49,800 方案" },
  { id: "tier_B", tag: "B", label: "預算充足，想了解 NT$88,000 旗艦產線或客製合作" },
  { id: "tier_C", tag: "C", label: "目前預算低於 NT$29,800／月，僅想了解單次專案" },
  { id: "tier_D", tag: "D", label: "我想洽詢「品牌形象官網建置（NT$48,000 起）」或其他獨立客製專案" },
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

/** 從定價頁哪個按鈕進入：官網建置套裝（website）或獨立專案（project） */
export const LEAD_SOURCES = ["website", "project"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export type LeadRoute = {
  level: LeadLevel;
  /** 後端名單標記，寫進 Notion 與通知 */
  tag: "[S級熱單]" | "[A級合格名單]" | "[B級待評估名單]" | "[低預算分流]" | "[官網建置詢價]" | "[獨立專案詢價]";
  /** 是否顯示 Calendly 預約 */
  showCalendar: boolean;
  /** 是否立即推播業務（24 小時內優先聯繫） */
  priority: boolean;
};

const HIGH_BUDGETS: readonly BudgetId[] = ["opt_4", "opt_5", "opt_6"];
const LOW_BUDGETS: readonly BudgetId[] = ["opt_1", "opt_2"];
const SOON: readonly TimingId[] = ["time_1", "time_2"];

/**
 * 分流規則（v2.2）：
 * - tier_D ＋ 從 ?type=website 進入 → [官網建置詢價]，顯示預約
 * - 其他 tier_D → [獨立專案詢價]，顯示預約
 * - tier_C → [低預算分流]，不顯示預約
 * - tier_A／B ＋ opt_1／opt_2 → [B級待評估名單]，仍顯示預約
 * - tier_A／B ＋ opt_4–6 ＋ time_1／2 → [S級熱單]，顯示預約並立即推播
 * - 其他 tier_A／B → [A級合格名單]，顯示預約
 */
export function routeLead(input: { tier: TierId; budget: BudgetId; timing: TimingId; source?: LeadSource }): LeadRoute {
  if (input.tier === "tier_D") {
    return { level: "D", tag: input.source === "website" ? "[官網建置詢價]" : "[獨立專案詢價]", showCalendar: true, priority: false };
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

export const PLAN_PARAMS = ["growth", "scale", "flagship"] as const;
export type PlanParam = (typeof PLAN_PARAMS)[number];
export const PLAN_LABELS: Record<PlanParam, string> = {
  growth: "Growth 啟動版",
  scale: "Scale 成長版",
  flagship: "Flagship 旗艦版",
};
