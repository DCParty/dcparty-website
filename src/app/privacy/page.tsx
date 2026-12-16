import type { Metadata } from "next";
import { DarkShell } from "@/components/site/ui";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CONTACT_EMAIL, LEGAL_ENTITY_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "隱私權政策",
  description: "DCParty × DC Films 依《個人資料保護法》說明本網站如何蒐集、處理、利用及保護您的個人資料。",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "2026 年 12 月";
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

const SECTIONS: { h: string; body: React.ReactNode }[] = [
  {
    h: "1. 適用範圍",
    body: (
      <p>
        本政策適用於您使用本網站瀏覽服務、填寫預約評估表單（/assess）、預約線上會議，或透過電子郵件及官方 LINE
        帳號與本公司聯繫時所涉及之個人資料蒐集、處理與利用。本政策不適用於本網站以外之第三方連結網站，亦不適用於非本公司所委託或參與管理之人員。
      </p>
    ),
  },
  {
    h: "2. 個人資料蒐集之目的",
    body: (
      <>
        <p>本公司依據法務部頒布之「個人資料保護法之特定目的及個人資料之類別」，基於以下特定目的蒐集您的個人資料：</p>
        <ul>
          <li>
            <strong>040 行銷：</strong>提供服務方案資訊、案例分享及商務合作提案。
          </li>
          <li>
            <strong>090 消費者、客戶管理與服務：</strong>進行 15 分鐘免費評估預約、需求篩選、報價諮詢、合約簽署及後續客戶服務。
          </li>
          <li>
            <strong>157 調查、統計與研究分析：</strong>透過網站流量與行為分析，優化網站體驗及廣告投放效能。
          </li>
          <li>
            <strong>181 其他經營合於營業登記項目或組織章程所定之業務。</strong>
          </li>
        </ul>
      </>
    ),
  },
  {
    h: "3. 蒐集之個人資料類別",
    body: (
      <>
        <p>當您使用本網站或填寫預約評估表單時，本公司可能蒐集以下資料：</p>
        <ul>
          <li>
            <strong>辨識個人者（C001）：</strong>姓名、電子郵件地址（Email）、聯絡電話、LINE ID、IP 位址、Cookie 識別碼。
          </li>
          <li>
            <strong>商業與服務評估資訊：</strong>所屬公司／品牌名稱、品牌官網或社群連結、每月廣告投放預算區間、行銷痛點、預計啟動時程與合作方案意向。
          </li>
          <li>
            <strong>網站瀏覽與裝置資訊：</strong>瀏覽器類型、裝置資訊、造訪頁面、停留時間及點擊行為紀錄。
          </li>
        </ul>
      </>
    ),
  },
  {
    h: "4. 個人資料利用之期間、地區、對象及方式",
    body: (
      <ul>
        <li>
          <strong>利用期間：</strong>自您提供資料之日起，至上述蒐集目的消失、或本公司依法令規定或執行業務所必須之保存期間屆滿為止（或至您行使刪除權為止）。
        </li>
        <li>
          <strong>利用地區：</strong>中華民國境內，以及本網站所使用之雲端主機與第三方商務工具（如電子郵件、表單、預約系統及分析服務）之伺服器所在地。
        </li>
        <li>
          <strong>利用對象：</strong>本公司內部業務、專案與客服人員，以及為完成預約、通知或網站分析所必要之第三方服務供應商（例如
          Calendly、Notion、Vercel、Google Analytics、Meta 等），本公司僅於必要範圍內提供，並要求其遵循相關資安與隱私保護規範。
        </li>
        <li>
          <strong>利用方式：</strong>以自動化機器或其他非自動化之方式（包含電子郵件、LINE、電話或線上會議）進行聯繫、名單分級與服務評估。
        </li>
      </ul>
    ),
  },
  {
    h: "5. Cookie 與第三方追蹤技術之使用",
    body: (
      <>
        <p>
          為提供更流暢的瀏覽體驗並評估行銷成效，本網站使用 Cookie 及相關追蹤技術（包含但不限於 Google Analytics 4 (GA4) 與 Meta
          Pixel），用以記錄訪客流量、頁面互動及轉換事件（如提交評估表單與完成會議預約）。
        </p>
        <p>您可隨時透過瀏覽器設定拒絕或刪除 Cookie，但拒絕使用 Cookie 可能會導致本網站部分功能或表單預填機制無法正常運作。</p>
      </>
    ),
  },
  {
    h: "6. 當事人權利行使",
    body: (
      <>
        <p>依中華民國《個人資料保護法》第 3 條規定，您就本公司所保有之個人資料，得隨時透過本政策第 9 條所列之聯絡方式行使下列權利：</p>
        <ol>
          <li>查詢或請求閱覽。</li>
          <li>請求製給複製本（本公司得酌收必要成本費用）。</li>
          <li>請求補充或更正。</li>
          <li>請求停止蒐集、處理或利用。</li>
          <li>請求刪除。</li>
        </ol>
      </>
    ),
  },
  {
    h: "7. 不提供個人資料之影響",
    body: (
      <p>
        您得自由選擇是否提供個人資料；惟若您拒絕提供預約表單中之必填欄位，或提供之資料不完整、不正確，本公司可能無法完成您的需求評估、預約排程或與您取得聯繫。
      </p>
    ),
  },
  {
    h: "8. 資料安全與政策修訂",
    body: (
      <p>
        本公司採取合理之技術與管理安全措施，防止個人資料被竊取、竄改、毀損、滅失或洩漏。本政策將因應法令修正或營運需求隨時修訂，修訂後之條款將直接公告於本網站，不另行個別通知。
      </p>
    ),
  },
  {
    h: "9. 聯絡方式",
    body: (
      <>
        <p>若您對本隱私權政策有任何疑問，或欲行使個人資料相關權利，請透過以下信箱與我們聯繫：</p>
        <ul>
          <li>
            <strong>聯絡信箱：</strong>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            <strong>營運單位：</strong>DCParty × DC Films（{LEGAL_ENTITY_NAME}）
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <DarkShell>
      <SiteNav minimal />
      <main className="mx-auto flex max-w-[820px] flex-col gap-10 px-6 pb-24 pt-32 md:px-8">
        <div className="flex flex-col gap-3">
          <h1 className="m-0 text-[clamp(32px,3.6vw,44px)] font-black">隱私權政策</h1>
          <p className="m-0 text-sm text-[#8E8E93]">最後更新日期：{UPDATED}</p>
        </div>
        <div className="flex flex-col gap-9 text-base leading-[1.85] text-[#C7C7CC] [&_a]:underline [&_a]:underline-offset-4 [&_li]:mb-1.5 [&_ol]:m-0 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:m-0 [&_strong]:font-bold [&_strong]:text-[#F2F1EE] [&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-6">
          <p>
            歡迎造訪 DCParty × DC Films 官方網站（<a href={SITE_URL}>{SITE_HOST}</a>，以下稱「本網站」）。本網站由 {LEGAL_ENTITY_NAME}
            （以下稱「本公司」）營運。本公司重視您的個人資料與隱私權保護，並依據中華民國《個人資料保護法》（以下稱「個資法」）及相關法令規定，訂定本隱私權政策，說明本公司如何蒐集、處理、利用及保護您的個人資料。
          </p>
          {SECTIONS.map((s) => (
            <section key={s.h} className="flex flex-col gap-3">
              <h2 className="m-0 text-xl font-black text-[#F2F1EE]">{s.h}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </DarkShell>
  );
}
