"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BUDGETS, ONE_TIME_OPTIONS, PAINS, PLAN_LABELS, TIERS, TIMINGS, routeLead, type BudgetId, type LeadLevel, type LeadPage, type LeadSource, type PainId, type PlanParam, type TierId, type TimingId } from "@/lib/assess";
import { trackLead, trackSchedule } from "@/lib/analytics";
import { ACCENT, ACCENT_TEXT, CONTACT_EMAIL, LEGAL_ENTITY_NAME, LINE_URL } from "@/lib/site-config";
import { CASE_OFFER, CASE_OFFER_LIMIT, CASE_OFFER_ON } from "@/lib/offer";
import { CheckIcon } from "@/components/site/ui";

const SOURCE_BANNER: Record<LeadSource, string> = {
  website: "你正在預約「形象官網」評估（NT$48,000 起，未稅，5 頁以內）。",
  website_pro: "你正在預約「進階官網」評估（NT$88,000 起，未稅，10 頁以內＋自行上稿後台）。",
  pilot: "你正在預約「單頁活動頁體驗」（NT$18,800，未稅，每品牌限購一次）。",
  pilot_case: `你正在申請活動頁「案例合作價」（${CASE_OFFER.price}，未稅，${CASE_OFFER_LIMIT}）。內容與體驗方案相同，條件是願意公開作品與成效。`,
  project: "你正在預約「獨立客製專案」諮詢（客製化 Web App、複雜電商或自動化系統）。",
};

const STEP_NAMES = ["基本資料", "品牌連結", "廣告預算", "行銷痛點", "預算門檻", "啟動時間"];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Props = { source?: LeadSource; plan?: PlanParam; from?: LeadPage; calendlyUrl: string; calendlyProjectUrl: string };
type Result = { level: LeadLevel; showCalendar: boolean };

function Radio({ on, onClick, children, role = "radio" }: { on: boolean; onClick: () => void; children: React.ReactNode; role?: "radio" | "checkbox" }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      className="flex min-h-[54px] w-full items-center gap-3.5 rounded-[14px] border px-[18px] py-2.5 text-left text-base transition-colors"
      style={{ borderColor: on ? ACCENT : "#34302F", background: on ? "#17110F" : "transparent" }}
    >
      {role === "radio" ? (
        <span className="h-5 w-5 flex-none rounded-full border-2 shadow-[inset_0_0_0_3px_#141211]" style={{ borderColor: on ? ACCENT : "#5C5654", background: on ? ACCENT : "transparent" }} />
      ) : (
        <span className="flex h-5 w-5 flex-none items-center justify-center rounded-md border-2 text-white" style={{ borderColor: on ? ACCENT : "#5C5654", background: on ? ACCENT : "transparent" }}>
          {on && <CheckIcon size={12} />}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </button>
  );
}

function Field({ id, label, ...rest }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-[#C7C7CC]">
        {label}
      </label>
      <input id={id} {...rest} className="min-h-[52px] rounded-xl border border-[#34302F] bg-[#000000] px-4 text-base text-[#FFFFFF] outline-none placeholder:text-[#5C5654] focus:border-[#6A6A70]" />
    </div>
  );
}

/** 「{Email} 或 加入官方 LINE。」預約載入失敗或時段不合時的聯絡方式 */
function ContactLinks() {
  return (
    <>
      <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
        {CONTACT_EMAIL}
      </a>{" "}
      或{" "}
      <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="underline">
        加入官方 LINE
      </a>
      。
    </>
  );
}

function CalendlyEmbed({ url, name, email, level, onBooked }: { url: string; name: string; email: string; level: LeadLevel; onBooked: () => void }) {
  const src = useMemo(() => {
    try {
      const u = new URL(url);
      u.searchParams.set("embed_type", "Inline");
      u.searchParams.set("embed_domain", typeof window === "undefined" ? "www.dcparty.co" : window.location.hostname);
      u.searchParams.set("hide_gdpr_banner", "1");
      u.searchParams.set("name", name);
      u.searchParams.set("email", email);
      u.searchParams.set("utm_source", "website");
      u.searchParams.set("utm_campaign", "assess");
      u.searchParams.set("utm_content", `lead_${level}`);
      return u.toString();
    } catch {
      return "";
    }
  }, [url, name, email, level]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!/^https:\/\/([a-z0-9-]+\.)?calendly\.com$/.test(e.origin)) return;
      const data = e.data as { event?: string } | null;
      if (data?.event === "calendly.event_scheduled") onBooked();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onBooked]);

  if (!src) return null;
  return <iframe title="選擇 15 分鐘會議時間" src={src} className="h-[720px] w-full rounded-xl border-0 bg-white" />;
}

export function AssessForm({ source, plan, from, calendlyUrl, calendlyProjectUrl }: Props) {
  /** URL 參數預選 Q4：type=website／website_pro／pilot／project → tier_D；plan=starter／growth／scale → tier_A；plan=flagship → tier_B */
  const preTier: TierId | null = source ? "tier_D" : plan === "flagship" ? "tier_B" : plan ? "tier_A" : null;
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [url, setUrl] = useState("");
  const [budget, setBudget] = useState<BudgetId | null>(null);
  const [pains, setPains] = useState<PainId[]>([]);
  const [tier, setTier] = useState<TierId | null>(preTier);
  const [oneTime, setOneTime] = useState<LeadSource | null>(source ?? null);
  const [timing, setTiming] = useState<TimingId | null>(null);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [booked, setBooked] = useState(false);

  const stepError = (): string => {
    if (step === 0 && !(name.trim() && company.trim() && EMAIL_RE.test(email.trim()) && contact.trim())) return "請填寫所有欄位，並確認 Email 格式正確";
    if (step === 1 && !url.trim()) return "請提供品牌網址或社群連結";
    if (step === 2 && !budget) return "請先完成這一題再繼續";
    if (step === 3 && pains.length === 0) return "請至少選擇一個痛點";
    if (step === 4 && !tier) return "請先完成這一題再繼續";
    if (step === 4 && tier === "tier_D" && !oneTime) return "請選擇想洽詢的單次方案";
    if (step === 5 && !timing) return "請先完成這一題再繼續";
    if (step === 5 && !consent) return "請先勾選同意隱私權政策，才能送出";
    return "";
  };

  const submit = async () => {
    if (!budget || !tier || !timing) return;
    const picked = tier === "tier_D" ? (oneTime ?? undefined) : undefined;
    setSending(true);
    setApiError("");
    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company, email, contact, url, budget, pains, tier, timing, consent, plan, source: picked, entry: source, from, website: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<Result> & { error?: string };
      if (!res.ok || !data.level) {
        setApiError(data.error || "送出失敗，請稍後再試。");
        return;
      }
      // 以伺服器判斷為準；前端規則相同，僅作保險
      const local = routeLead({ tier, budget, timing, source: picked });
      const r: Result = { level: data.level, showCalendar: data.showCalendar ?? local.showCalendar };
      setResult(r);
      trackLead(r.level);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setApiError("網路連線不穩，請稍後再試。");
    } finally {
      setSending(false);
    }
  };

  const next = () => {
    const e = stepError();
    if (e) {
      setErr(e);
      return;
    }
    setErr("");
    if (step === 5) submit();
    else setStep(step + 1);
  };

  const meetingList =
    tier !== "tier_D"
      ? ["對你目前官網與社群素材的初步觀察", "符合需求的月訂方案建議", "季約排程與預計啟動時間"]
      : oneTime === "website" || oneTime === "website_pro"
        ? ["確認網站頁數與功能範圍", "建議的頁面架構與上線時程", "報價與素材準備清單"]
        : oneTime === "pilot"
          ? ["確認活動目的與導流方式", "建議的頁面架構與轉換文案方向", "交期排程與轉季約折抵說明"]
          : oneTime === "pilot_case"
            ? ["確認活動目的與導流方式", "建議的頁面架構與轉換文案方向", "說明要公開哪些內容，由你決定要不要參加"]
          : ["釐清專案範圍與優先順序", "建議的開發方式與時程", "後續報價流程說明"];
  const calUrl = result?.level === "D" ? calendlyProjectUrl || calendlyUrl : calendlyUrl;
  const firstName = name.trim() || "你";

  return (
    <div className="mx-auto flex max-w-[1240px] flex-wrap gap-12 px-6 pb-24 pt-32 md:px-8">
      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6 lg:max-w-[400px]">
        <p className="m-0 text-sm tracking-[0.12em]" style={{ color: ACCENT_TEXT }}>
          15 分鐘免費評估
        </p>
        <h1 className="m-0 text-[clamp(34px,3.6vw,46px)] font-black leading-[1.2]">
          先聊 15 分鐘，
          <br />
          確認合作方向
          <br />
          再開始。
        </h1>
        <p className="m-0 text-base text-[#A1A1A6]">回答 5 個簡短問題，我們會先看過你的官網與社群現況，在會議中建議適合的做法。</p>
        <div className="flex flex-col gap-3 rounded-[18px] border border-[#2B2827] bg-[#0E0E0E] p-6">
          <span className="text-[15px] font-bold">會議中你會得到</span>
          {meetingList.map((t) => (
            <span key={t} className="flex items-center gap-3 text-[15px] text-[#D8D8DC]">
              <CheckIcon size={16} className="text-[#E47057]" />
              {t}
            </span>
          ))}
        </div>
        {plan && !result && <p className="m-0 text-sm text-[#8E8E93]">你從定價頁選擇了：{PLAN_LABELS[plan]}（第 4 題已預選對應選項，可再修改）</p>}
      </aside>

      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <div className="flex min-h-[560px] flex-col gap-6 rounded-[24px] border border-[#2B2827] bg-[#141211] p-6 sm:p-9">
          {!result && (
            <>
              <div className="flex flex-col gap-2.5">
                <span className="flex justify-between text-sm text-[#A1A1A6]">
                  <span>
                    第 {step + 1} / 6 步
                  </span>
                  <span>{STEP_NAMES[step]}</span>
                </span>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#2B2827]" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={step + 1} aria-label="填寫進度">
                  <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${((step + 1) / 6) * 100}%`, background: ACCENT }} />
                </div>
              </div>

              {source && step === 0 && (
                <p className="m-0 rounded-xl border border-[#3A2622] bg-[#1C1512] px-4 py-3 text-sm text-[#E7E5E4]">
                  {SOURCE_BANNER[source]}第 4 題已為你預選「單次方案」，可再修改。
                </p>
              )}

              <div key={step} className="dc-pop flex flex-col gap-4">
                {step === 0 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">先認識一下你</h2>
                    <span className="text-sm text-[#8E8E93]">以下皆為必填</span>
                    <Field id="f-name" label="姓名" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                    <Field id="f-company" label="公司／品牌名稱" type="text" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
                    <Field id="f-email" label="工作 Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <Field id="f-contact" label="LINE ID 或聯絡電話" type="text" value={contact} onChange={(e) => setContact(e.target.value)} />
                    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label htmlFor="f-hp-x9">請勿填寫此欄</label>
                      <input id="f-hp-x9" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                    </div>
                  </>
                )}
                {step === 1 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">品牌網址或社群連結</h2>
                    <p className="m-0 text-[15px] text-[#A1A1A6]">請提供您的品牌官網、電商賣場，或主要經營的 IG／粉專連結。</p>
                    <Field id="f-url" label="品牌網址或社群連結" type="url" inputMode="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />
                  </>
                )}
                {step === 2 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">目前每月廣告投放預算</h2>
                    <div role="radiogroup" aria-label="每月廣告投放預算" className="grid gap-2 sm:grid-cols-2">
                      {BUDGETS.map((o) => (
                        <Radio key={o.id} on={budget === o.id} onClick={() => setBudget(o.id)}>
                          {o.label}
                        </Radio>
                      ))}
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">目前最想解決的行銷痛點</h2>
                    <span className="text-sm text-[#8E8E93]">可複選</span>
                    <div role="group" aria-label="行銷痛點" className="flex flex-col gap-2">
                      {PAINS.map((o) => (
                        <Radio key={o.id} role="checkbox" on={pains.includes(o.id)} onClick={() => setPains((ps) => (ps.includes(o.id) ? ps.filter((p) => p !== o.id) : [...ps, o.id]))}>
                          {o.label}
                        </Radio>
                      ))}
                    </div>
                  </>
                )}
                {step === 4 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">預算與季約門檻確認</h2>
                    <p className="m-0 text-[15px] text-[#A1A1A6]">我們的月訂方案為季約制（月費 NT$15,800 – NT$88,000，未稅），這是否符合您目前的預算規劃？若想洽詢官網建置、單頁活動頁體驗或客製專案，請選「單次方案」。</p>
                    <div role="radiogroup" aria-label="預算與季約門檻" className="flex flex-col gap-2">
                      {TIERS.map((o) => (
                        <Radio key={o.id} on={tier === o.id} onClick={() => setTier(o.id)}>
                          <span className="block text-xs font-bold" style={{ color: tier === o.id ? ACCENT_TEXT : "#8E8E93" }}>
                            選項 {o.tag}
                          </span>
                          {o.label}
                        </Radio>
                      ))}
                    </div>
                    {tier === "tier_D" && (
                      <div className="dc-pop flex flex-col gap-3 pt-2">
                        <h3 id="one-time-q" className="m-0 text-lg font-bold">
                          想洽詢哪一種單次方案？
                        </h3>
                        <div role="radiogroup" aria-labelledby="one-time-q" className="grid gap-2 sm:grid-cols-2">
                          {ONE_TIME_OPTIONS.map((o) => (
                            <Radio key={o.id} on={oneTime === o.id} onClick={() => setOneTime(o.id)}>
                              {o.label}
                            </Radio>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
                {step === 5 && (
                  <>
                    <h2 className="m-0 text-[26px] font-black">預計啟動時間</h2>
                    <div role="radiogroup" aria-label="預計啟動時間" className="grid gap-2 sm:grid-cols-2">
                      {TIMINGS.map((o) => (
                        <Radio key={o.id} on={timing === o.id} onClick={() => setTiming(o.id)}>
                          {o.label}
                        </Radio>
                      ))}
                    </div>
                    <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-[14px] border px-4 py-3 text-sm leading-[1.7] text-[#D8D8DC]" style={{ borderColor: consent ? ACCENT : "#34302F" }}>
                      <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-[18px] w-[18px] flex-none" style={{ accentColor: ACCENT }} />
                      <span>
                        我已詳閱並同意
                        <Link href="/privacy" target="_blank" className="ml-0.5 underline underline-offset-4">
                          隱私權政策
                        </Link>
                        ，同意 DCParty（{LEGAL_ENTITY_NAME}）基於服務評估與商務聯繫之目的，蒐集、處理及利用我所填寫之個人資料。
                      </span>
                    </label>
                  </>
                )}
              </div>

              <div className="mt-auto flex flex-col gap-2.5">
                {(err || apiError) && (
                  <span role="alert" className="text-sm text-[#FF8A7A]">
                    {err || apiError}
                    {apiError && (
                      <>
                        {" "}
                        你也可以直接寫信到{" "}
                        <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                          {CONTACT_EMAIL}
                        </a>{" "}
                        或{" "}
                        <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="underline">
                          加入 LINE
                        </a>
                        。
                      </>
                    )}
                  </span>
                )}
                <div className="flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErr("");
                        setStep(step - 1);
                      }}
                      className="min-h-[52px] rounded-full border border-[#3E3A39] px-6 text-[15px]"
                    >
                      上一步
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="button" onClick={next} disabled={sending} className="min-h-[52px] rounded-full px-8 text-base font-bold text-white transition hover:opacity-90 disabled:opacity-60" style={{ background: ACCENT }}>
                    {step === 5 ? (sending ? "送出中…" : "送出評估") : "下一步"}
                  </button>
                </div>
              </div>
            </>
          )}

          {result?.showCalendar && (
            <div className="dc-pop flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <span className="text-sm font-bold" style={{ color: ACCENT_TEXT }}>
                  謝謝你，{firstName}
                </span>
                <h2 className="m-0 text-[28px] font-black">{booked ? "已完成預約，會議連結已寄到你的信箱" : "選一個 15 分鐘線上會議時間"}</h2>
                <p className="m-0 text-[15px] text-[#A1A1A6]">
                  {result.level === "D" ? `會議前我們會先看過 ${company.trim() || "你的品牌"} 的現有網站與需求。` : `會議前我們會先看過 ${company.trim() || "你的品牌"} 的官網與社群素材。`}
                  {calUrl && " 姓名與 Email 已自動帶入。"}
                </p>
              </div>
              {calUrl ? (
                <>
                  <CalendlyEmbed
                    url={calUrl}
                    name={name.trim()}
                    email={email.trim()}
                    level={result.level}
                    onBooked={() => {
                      if (!booked) trackSchedule(result.level);
                      setBooked(true);
                    }}
                  />
                  {!booked && (
                    <p className="m-0 text-sm text-[#C7C7CC]">
                      看不到時段，或時間都不方便？請寫信到 <ContactLinks />
                    </p>
                  )}
                </>
              ) : (
                <div className="flex flex-col gap-3 rounded-2xl border border-[#2B2827] bg-[#0E0E0E] p-6 text-[15px] text-[#C7C7CC]">
                  <span>我們會在 1 個工作天內寄送可選的會議時段到 {email.trim()}。</span>
                  <span>
                    想更快約時間，也可以直接寫信到{" "}
                    <ContactLinks />
                  </span>
                </div>
              )}
            </div>
          )}

          {result && !result.showCalendar && (
            <div className="dc-pop flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <span className="text-sm font-bold" style={{ color: ACCENT_TEXT }}>
                  感謝填寫，{firstName}
                </span>
                <h2 className="m-0 text-[28px] font-black">先從適合你現階段的方式開始</h2>
                <p className="m-0 text-[15px] text-[#A1A1A6]">月訂方案較適合每月固定需要網站更新與社群素材的品牌。若 {company.trim() || "你的品牌"} 還沒有官網，或目前只需要單次製作，可以從單次方案開始。</p>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl border border-[#2B2827] bg-[#0E0E0E] p-6">
                <span className="text-base font-black">單次方案</span>
                <span className="text-sm text-[#A1A1A6]">不需簽季約，不含月費；報價皆為未稅（5% 營業稅另計）</span>
                <div className="flex flex-wrap gap-2">
                  {[...(CASE_OFFER_ON ? [`活動頁案例合作價 ${CASE_OFFER.price}（${CASE_OFFER_LIMIT}）`] : []), "單頁活動頁體驗 NT$18,800", "形象官網 NT$48,000 起", "進階官網 NT$88,000 起", "客製系統與 Web App 開發"].map((t) => (
                    <span key={t} className="rounded-full bg-[#221F1E] px-3 py-1.5 text-[13px] text-[#E7E5E4]">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="text-sm text-[#C7C7CC]">在 LINE 告訴我們專案需求與預計時程，我們評估後回覆報價。官網上線後，若需要持續維護與產出社群素材，可再銜接月訂方案（NT$15,800 起）。</span>
                <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <Link href="/#work" className="font-bold text-white underline underline-offset-4">
                    看整合案例 →
                  </Link>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#C7C7CC] underline underline-offset-4">
                    {CONTACT_EMAIL}
                  </a>
                </span>
              </div>
              <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-16 items-center justify-between gap-3 rounded-2xl px-6 py-3 font-bold text-white transition hover:opacity-90" style={{ background: "#06C755" }}>
                <span className="flex flex-col">
                  <span className="text-base">加入官方 LINE，看更多官網與素材案例</span>
                  <span className="text-[13px] font-medium opacity-90">預算準備好時，隨時可以回來預約評估</span>
                </span>
                <span aria-hidden>→</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
