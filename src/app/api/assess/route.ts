import { NextResponse } from "next/server";
import { Client } from "@notionhq/client";
import {
  BUDGETS,
  LEAD_PAGES,
  LEAD_PAGE_LABELS,
  ONE_TIME_OPTIONS,
  PAINS,
  PLAN_LABELS,
  PLAN_PARAMS,
  TIERS,
  TIMINGS,
  isBudgetId,
  isPainId,
  isTierId,
  isTimingId,
  labelOf,
  parseLeadSource,
  routeLead,
  type LeadPage,
  type LeadRoute,
  type LeadSource,
  type PlanParam,
} from "@/lib/assess";
import { EMAIL_REGEX, clientIp, isAllowedOrigin, isRateLimited } from "@/lib/request-guard";

type Lead = {
  name: string;
  company: string;
  email: string;
  contact: string;
  url: string;
  budget: string;
  pains: string[];
  tier: string;
  timing: string;
  plan?: PlanParam;
  /** 選了單次方案時，表單裡勾的項目（決定分級標記） */
  source?: LeadSource;
  /** 從定價頁哪個按鈕進來（只做備註） */
  entry?: LeadSource;
  /** 從哪個服務頁進來（首頁定價區不帶） */
  from?: LeadPage;
};

const ENTRY_LABELS: Record<LeadSource, string> = {
  website: "定價頁「預約官網建置評估」",
  website_pro: "定價頁「預約進階官網評估」",
  pilot: "定價頁「預約活動頁體驗」",
  pilot_case: "「申請案例合作價」連結",
  project: "定價頁「預約獨立專案諮詢」",
};

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

function summary(lead: Lead, route: LeadRoute): string {
  return [
    `名單標記：${route.tag}`,
    `公司／品牌：${lead.company}`,
    `LINE／電話：${lead.contact}`,
    `品牌連結：${lead.url}`,
    `Q2 每月廣告預算：${labelOf(BUDGETS, lead.budget)}（${lead.budget}）`,
    `Q3 行銷痛點：${lead.pains.map((p) => labelOf(PAINS, p)).join("；")}`,
    `Q4 預算門檻：${labelOf(TIERS, lead.tier)}（${lead.tier}）`,
    `Q5 啟動時間：${labelOf(TIMINGS, lead.timing)}（${lead.timing}）`,
    lead.plan ? `${lead.from ? "點選方案" : "從定價頁點選"}：${PLAN_LABELS[lead.plan]}` : "",
    lead.tier === "tier_D" && lead.source ? `單次方案項目：${labelOf(ONE_TIME_OPTIONS, lead.source)}` : "",
    lead.from ? `入口：${LEAD_PAGE_LABELS[lead.from]}` : lead.entry ? `入口：${ENTRY_LABELS[lead.entry]}` : "",
    `下一步：${route.showCalendar ? "已顯示 Calendly 預約" : "未顯示預約，存入名單庫培育"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** 寫入 Notion 名單庫。先帶「名單分級」欄位，資料庫沒有這個欄位時改用基本欄位重試。 */
async function saveToNotion(lead: Lead, route: LeadRoute): Promise<boolean> {
  const key = process.env.NOTION_API_KEY;
  const db = process.env.NOTION_DATABASE_ID_LEADS || process.env.NOTION_DATABASE_ID_CONTACT;
  if (!key || !db) return false;
  const notion = new Client({ auth: key });
  const base: Record<string, unknown> = {
    姓名: { title: [{ text: { content: `${route.tag} ${lead.name}`.slice(0, 2000) } }] },
    Email: { email: lead.email },
    電話: { phone_number: lead.contact.slice(0, 50) },
    需求說明: { rich_text: [{ text: { content: summary(lead, route).slice(0, 2000) } }] },
    處理狀態: { select: { name: "待處理" } },
  };
  const full = { ...base, 名單分級: { select: { name: route.tag.replace(/[[\]]/g, "") } } };
  for (const properties of [full, base]) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await notion.pages.create({ parent: { database_id: db }, properties: properties as any });
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code !== "validation_error") {
        console.error("[assess] Notion 寫入失敗:", err instanceof Error ? err.message : String(err));
        return false;
      }
    }
  }
  console.error("[assess] Notion 欄位不符，請確認名單資料庫有：姓名、Email、電話、需求說明、處理狀態");
  return false;
}

/**
 * 推播通知：設定 LEAD_NOTIFY_WEBHOOK_URL 後，每筆名單都會 POST 一份 JSON（Slack／Discord／Zapier／Make 皆可接）。
 * S 級熱單的訊息以【立即聯繫】開頭，並帶 priority: true。
 */
async function notify(lead: Lead, route: LeadRoute): Promise<boolean> {
  const url = process.env.LEAD_NOTIFY_WEBHOOK_URL;
  if (!url) return false;
  const head = route.priority ? `【立即聯繫｜24 小時內】${route.tag}` : route.tag;
  const text = `${head} ${lead.name}（${lead.company}）${lead.email}\n${summary(lead, route)}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        content: text.slice(0, 1900),
        priority: route.priority,
        lead: { ...lead, tag: route.tag, level: route.level },
      }),
    });
    if (!res.ok) console.error("[assess] 通知 webhook 回應", res.status);
    return res.ok;
  } catch (err) {
    console.error("[assess] 通知 webhook 失敗:", err instanceof Error ? err.message : String(err));
    return false;
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "請從官網頁面重新整理後再送出。" }, { status: 403 });
  }
  if (isRateLimited(`assess:${clientIp(request)}`)) {
    return NextResponse.json({ error: "送出太頻繁，請稍後再試。" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "資料格式錯誤" }, { status: 400 });
  }

  // 防機器人欄位：真人看不到，有值就當作送出成功但不處理
  if (str(body.website, 200)) {
    return NextResponse.json({ ok: true, level: "C", showCalendar: false });
  }

  const pains = Array.isArray(body.pains) ? [...new Set(body.pains.filter(isPainId))] : [];
  const plan = PLAN_PARAMS.find((p) => p === body.plan);
  const lead: Lead = {
    name: str(body.name, 100),
    company: str(body.company, 120),
    email: str(body.email, 200),
    contact: str(body.contact, 100),
    url: str(body.url, 300),
    budget: String(body.budget ?? ""),
    pains,
    tier: String(body.tier ?? ""),
    timing: String(body.timing ?? ""),
    plan,
    source: parseLeadSource(body.source),
    entry: parseLeadSource(body.entry),
    from: LEAD_PAGES.find((p) => p === body.from),
  };

  if (!lead.name || !lead.company || !lead.contact || !lead.url) {
    return NextResponse.json({ error: "請填寫所有必填欄位" }, { status: 400 });
  }
  if (!EMAIL_REGEX.test(lead.email)) {
    return NextResponse.json({ error: "Email 格式不正確" }, { status: 400 });
  }
  if (!isBudgetId(lead.budget) || !isTierId(lead.tier) || !isTimingId(lead.timing) || pains.length === 0) {
    return NextResponse.json({ error: "請完成所有題目" }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ error: "請先勾選同意隱私權政策" }, { status: 400 });
  }

  const route = routeLead({ tier: lead.tier, budget: lead.budget, timing: lead.timing, source: lead.source });
  const [saved, notified] = await Promise.all([saveToNotion(lead, route), notify(lead, route)]);

  if (!saved && !notified) {
    return NextResponse.json({ error: "表單暫時無法送出，請改用 Email 或 LINE 與我們聯繫。" }, { status: 503 });
  }
  return NextResponse.json({ ok: true, level: route.level, showCalendar: route.showCalendar });
}
