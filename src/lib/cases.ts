import type { CaseType, PartnerLogo, WorkItem } from "./types";

type RawWork = WorkItem & { caseType?: string; featured?: boolean };

/** Notion 讀不到作品時的備援（皆為現行官網已公開的作品） */
const FALLBACK_WORKS: RawWork[] = [
  { id: "default-work-1", title: "沐朋室內設計", slug: "mupeng", category: "網頁設計", image: "https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/mupeng-co.png", url: "https://mupeng.co", description: "室內設計公司品牌網站，展現空間美學與設計理念。" },
  { id: "default-work-2", title: "麗晨建設 Live True", slug: "livetrue", category: "品牌設計", image: "https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/livetrue-com-tw.png", url: "https://livetrue.com.tw", description: "高端建設品牌形象網站，強化市場定位與購屋體驗。" },
  { id: "default-work-3", title: "影製所 DC Film School", slug: "dcfilmschool", category: "網頁設計", image: "https://res.cloudinary.com/dkfbkya8e/image/upload/f_auto,q_auto/dcparty/works/dcfilmschool-com.png", url: "https://dcfilmschool.com", description: "影視教育機構官網，展示課程特色與學員作品成果。" },
];

const DEMO_RE = /clone|demo|概念|練習|示範/i;
/** 自家品牌：可以當案例，但不放「合作品牌」Logo 牆 */
const OWN_BRAND_RE = /影製所|dc\s*film/i;

/**
 * 案例標籤：Notion「案例標籤」有填就照填的；沒填時，GitHub 專案或名稱含 clone／demo／概念的作品視為概念示範，
 * 其餘視為真實專案（與現行官網的呈現一致）。正式上線前建議在 Notion 逐筆填寫確認。
 */
export function caseTypeOf(w: RawWork): CaseType {
  if (w.caseType === "真實專案" || w.caseType === "概念示範 Demo") return w.caseType;
  if (w.caseType && DEMO_RE.test(w.caseType)) return "概念示範 Demo";
  if (w.id.startsWith("github-") || DEMO_RE.test(`${w.title} ${w.category}`)) return "概念示範 Demo";
  return "真實專案";
}

/** 首頁案例：勾選「首頁精選」的作品優先，否則取排序最前的 3 筆（不含 GitHub 專案） */
export function pickHomeCases(raw: RawWork[]): WorkItem[] {
  const pool = (raw.length ? raw : FALLBACK_WORKS).filter((w) => !w.id.startsWith("github-"));
  const featured = pool.filter((w) => w.featured);
  const chosen = (featured.length ? featured : pool).slice(0, 3);
  return chosen.map((w) => ({ ...w, caseType: caseTypeOf(w) }));
}

/**
 * 信任區合作品牌牆：只放確認過的真實客戶（規格書 v2.0：練習作或概念作嚴禁放入）。
 * Notion「合作品牌」資料庫有資料就只用它（由你們自行維護授權名單）；
 * 沒有時才退回作品，而且只收 Notion「案例標籤」明確填了「真實專案」的作品，並排除自家品牌。
 * 沒填標籤的作品一律不上牆：caseTypeOf() 會把沒填的當成真實專案，那只適合案例卡片的預設顯示，不能拿來宣稱客戶。
 */
export function pickLogoWall(partnerLogos: PartnerLogo[], raw: RawWork[]): PartnerLogo[] {
  const fromNotion = partnerLogos.filter((p) => p.name?.trim());
  if (fromNotion.length) return fromNotion;
  const seen = new Set<string>();
  return raw
    .filter((w) => w.caseType === "真實專案" && !OWN_BRAND_RE.test(w.title))
    .filter((w) => (seen.has(w.title) ? false : (seen.add(w.title), true)))
    .slice(0, 10)
    .map((w) => ({ id: w.id, name: w.title }));
}
