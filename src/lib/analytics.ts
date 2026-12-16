/**
 * 轉換追蹤：GA4（layout 載入 gtag）與 Meta Pixel（MetaPixel 元件載入 fbq）。
 * 兩者都沒載入時（例如被擋廣告外掛擋掉）安靜略過，不影響表單流程。
 * 不傳姓名、Email 等個資，只傳名單分級。
 */

type Fn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Fn;
    fbq?: Fn;
  }
}

function send(event: "Lead" | "Schedule", params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
  } catch {
    // 追蹤失敗不影響使用者
  }
  try {
    window.fbq?.("track", event, params);
  } catch {
    // 同上
  }
}

/** /assess 送出成功時觸發 */
export function trackLead(level: string) {
  send("Lead", { lead_level: level, content_category: "15min_assessment" });
}

/** Calendly 完成預約時觸發 */
export function trackSchedule(level: string) {
  send("Schedule", { lead_level: level, content_category: "15min_assessment" });
}
