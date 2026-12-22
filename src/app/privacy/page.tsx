import type { Metadata } from "next";
import { DarkShell } from "@/components/site/ui";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { pageMetadata } from "@/lib/page-metadata";
import { COMPANY_ADDRESS, CONTACT_EMAIL, LEGAL_ENTITY_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "隱私權政策",
  description: "DCParty（迪斯夢想股份有限公司）依《個人資料保護法》說明本網站如何蒐集、處理及利用您的個人資料。",
  path: "/privacy",
});

const UPDATED = "2026 年 12 月";
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** 文案依「官網改版最終規格書 工程師交付版 v2.0」第五節；第 4 條第三方工具另補上實際使用的 Notion、Vercel。 */
const SECTIONS: { h: string; body: React.ReactNode }[] = [
  {
    h: "1. 適用範圍",
    body: (
      <p>
        適用於您瀏覽本網站、填寫預約評估表單（/assess）、預約線上會議，或透過電子郵件及官方 LINE 帳號與本公司聯繫時所涉及之個人資料蒐集、處理與利用。不適用於本網站以外之第三方連結網站。
      </p>
    ),
  },
  {
    h: "2. 蒐集目的",
    body: <p>040 行銷、090 消費者／客戶管理與服務（評估預約、報價諮詢與客戶服務）、157 調查統計與研究分析、181 其他經營合於營業登記項目所定之業務。</p>,
  },
  {
    h: "3. 蒐集類別",
    body: (
      <p>
        辨識個人者（姓名、Email、聯絡電話、LINE ID、IP 位址、Cookie 識別碼）、商業評估資訊（公司／品牌名稱、官網連結、月廣告預算區間、行銷痛點、啟動時程與合作意向）及網站瀏覽裝置資訊。
      </p>
    ),
  },
  {
    h: "4. 利用期間、地區、對象及方式",
    body: (
      <p>
        自您提供之日起至蒐集目的消失或依法保存期間屆滿為止；利用地區為中華民國境內及雲端／第三方商務工具（如 Calendly、Notion、Vercel、Google Analytics、Meta
        等）伺服器所在地；僅於必要範圍內供內部人員及委外工具進行聯繫、名單分級與分析。
      </p>
    ),
  },
  {
    h: "5. Cookie 與追蹤技術",
    body: <p>本網站使用 Cookie、Google Analytics 4 (GA4) 與 Meta Pixel 記錄流量與轉換事件（提交評估與完成預約）。您可透過瀏覽器拒絕 Cookie，惟可能影響部分表單功能。</p>,
  },
  {
    h: "6. 當事人權利",
    body: <p>依個資法第 3 條，您得隨時向本公司請求查詢閱覽、製給複製本、補充更正、停止蒐集處理利用或刪除個資。</p>,
  },
  {
    h: "7. 不提供之影響",
    body: <p>若拒絕提供必填欄位或資料不正確，可能無法完成需求評估或會議排程。</p>,
  },
  {
    h: "8. 政策修訂與聯絡方式",
    body: (
      <>
        <p>本政策修訂將直接公告於本網站。如需行使個資權利或有任何疑問，請聯繫：</p>
        <ul>
          <li>
            <strong>{LEGAL_ENTITY_NAME}（DCParty）</strong>
          </li>
          <li>地址：{COMPANY_ADDRESS}</li>
          <li>
            信箱：<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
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
        <div className="flex flex-col gap-9 text-base leading-[1.85] text-[#C7C7CC] [&_a]:underline [&_a]:underline-offset-4 [&_li]:mb-1.5 [&_ol]:m-0 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:m-0 [&_strong]:font-bold [&_strong]:text-[#FFFFFF] [&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-6">
          <p>
            歡迎造訪 DCParty 官方網站（<a href={SITE_URL}>{SITE_HOST}</a>，以下稱「本網站」）。本網站由 {LEGAL_ENTITY_NAME}
            （以下稱「本公司」）營運。本公司重視您的個人資料與隱私權保護，並依據中華民國《個人資料保護法》及相關法令規定，訂定本隱私權政策。
          </p>
          {SECTIONS.map((s) => (
            <section key={s.h} className="flex flex-col gap-3">
              <h2 className="m-0 text-xl font-black text-[#FFFFFF]">{s.h}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </DarkShell>
  );
}
