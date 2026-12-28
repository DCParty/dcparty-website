import type { Metadata } from "next";
import { BRAND_NAME, SITE_URL } from "./site-config";

/** 沒有自己封面圖的頁面，分享時使用的預設圖 */
export const DEFAULT_OG_IMAGE = "https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/mupeng-co.png";

type Input = {
  /** 不含「| DCParty」，後綴由 app/layout.tsx 的 title.template 統一加上，自己寫會重複 */
  title: string;
  description?: string;
  /** 站內路徑，例如 /blog；canonical 與 og:url 都用它 */
  path: string;
  image?: string;
  type?: "website" | "article";
};

/** 把站內路徑轉成正式網址。首頁維持 https://www.dcparty.co（不加尾斜線），與既有 canonical 一致。 */
export function absoluteUrl(path: string): string {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * 首頁以外各頁的 metadata。Next.js 不會逐欄合併 openGraph／twitter：子頁沒寫就整組沿用 layout
 * （若 layout 寫死首頁網址，og:url 會指回首頁），只寫一部分則其餘欄位消失，所以一律在這裡產生完整的一組。
 * canonical 與 og:url 都輸出絕對網址，避免子頁互相覆蓋。
 */
export function pageMetadata({ title, description, path, image, type = "website" }: Input): Metadata {
  const shareTitle = `${title} | ${BRAND_NAME}`;
  const images = [image || DEFAULT_OG_IMAGE];
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type, locale: "zh_TW", siteName: BRAND_NAME, url, title: shareTitle, description, images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
