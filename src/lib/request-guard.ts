import { SITE_URL } from "@/lib/site-config";

/**
 * 表單 API 共用防護：同源檢查（CSRF）與單一 instance 的簡易限流。
 * 注意：Vercel 無伺服器多實例下，限流只在單一 instance 內有效，仍能擋掉大部分連點與粗糙的灌單。
 */

const buckets = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string, limit = 3, windowMs = 60_000): boolean {
  const now = Date.now();
  if (buckets.size > 500) {
    for (const [k, v] of buckets) if (now > v.resetAt) buckets.delete(k);
  }
  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (entry.count >= limit) return true;
  entry.count++;
  return false;
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "unknown";
}

/** 允許：正式網址（含 www／不含 www 兩種寫法）、Vercel 預覽網址、本機開發 */
export function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true; // 非瀏覽器請求沒有 Origin
  if (process.env.NODE_ENV === "development") return true;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  if (host.endsWith(".vercel.app")) return true;
  // SITE_URL 未設定 NEXT_PUBLIC_SITE_URL 時預設為 https://www.dcparty.co，避免正式站漏設環境變數就擋掉所有表單
  try {
    const siteHost = new URL(SITE_URL).host.replace(/^www\./, "");
    if (host.replace(/^www\./, "") === siteHost) return true;
  } catch {
    // 設定值不是合法網址就略過
  }
  return false;
}

export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
