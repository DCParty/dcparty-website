import type { Metadata } from "next";
import { DarkShell } from "@/components/site/ui";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "隱私權政策",
  description: "DCParty × DC Films 如何蒐集、處理與利用你在本網站留下的個人資料。",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "2026 年 12 月 16 日";

const SECTIONS: { h: string; body: React.ReactNode }[] = [
  {
    h: "一、蒐集者",
    body: <p>本網站由 DCParty（與合作夥伴 DC Films，以下合稱「本團隊」）經營。本政策依《個人資料保護法》說明本團隊如何蒐集、處理及利用你的個人資料。</p>,
  },
  {
    h: "二、蒐集目的",
    body: (
      <ul>
        <li>回覆你的評估或諮詢需求、安排線上會議並與你聯繫（行銷、客戶管理與服務）。</li>
        <li>評估合適的合作方案並提供報價。</li>
        <li>經你同意後，寄送服務相關資訊或案例分享；你可隨時要求停止。</li>
        <li>網站流量統計與廣告成效分析，以改善網站內容。</li>
      </ul>
    ),
  },
  {
    h: "三、蒐集的資料類別",
    body: (
      <ul>
        <li>識別資料：姓名、公司或品牌名稱、Email、電話或 LINE ID。</li>
        <li>你在評估表單中提供的內容：品牌網址或社群連結、廣告預算區間、行銷需求與預計啟動時間。</li>
        <li>預約會議時於 Calendly 填寫的資料。</li>
        <li>瀏覽紀錄：透過 Cookie 與類似技術取得的裝置、瀏覽器與頁面瀏覽資訊（Google Analytics、Meta Pixel）。</li>
      </ul>
    ),
  },
  {
    h: "四、利用期間、地區、對象與方式",
    body: (
      <ul>
        <li>期間：自蒐集起至蒐集目的消失為止；未成為客戶者，最長保存 3 年，或於你要求刪除時提前刪除。法令另有保存規定者從其規定。</li>
        <li>地區：臺灣，以及下列服務供應商的伺服器所在地區。</li>
        <li>對象：本團隊；以及協助本團隊提供服務的供應商，包括 Notion（名單管理）、Calendly（會議預約）、Google（網站分析）、Meta（廣告成效衡量）、Vercel（網站主機）。供應商僅於提供服務所需範圍內處理資料。</li>
        <li>方式：以電子方式儲存與處理，用於聯繫、會議安排、方案評估與統計分析。本團隊不會出售你的個人資料。</li>
      </ul>
    ),
  },
  {
    h: "五、你的權利",
    body: (
      <>
        <p>你可以就你的個人資料向本團隊請求：查詢或閱覽、製給複製本、補充或更正、停止蒐集處理或利用、刪除。</p>
        <p>
          請來信 <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>，我們會在確認身分後盡速處理。
        </p>
      </>
    ),
  },
  {
    h: "六、不提供資料的影響",
    body: <p>你可以自由選擇是否提供資料。但若未提供評估表單的必填欄位，我們將無法與你聯繫或安排會議。</p>,
  },
  {
    h: "七、Cookie 與追蹤技術",
    body: <p>本網站使用 Google Analytics 與 Meta Pixel 了解網站使用情形與廣告成效，相關工具可能透過 Cookie 收集匿名或去識別化的瀏覽資訊。你可以在瀏覽器設定中封鎖或刪除 Cookie，網站主要功能仍可使用。我們不會把你在表單填寫的姓名、Email 等資料傳送給上述分析工具。</p>,
  },
  {
    h: "八、資料安全",
    body: <p>本團隊採取合理的技術與管理措施保護你的個人資料，並限制只有需要處理的人員可以存取。</p>,
  },
  {
    h: "九、政策修訂",
    body: <p>本政策如有修訂，將公布於本頁並更新下方日期。重大變更時，我們會以適當方式通知。</p>,
  },
];

export default function PrivacyPage() {
  return (
    <DarkShell>
      <SiteNav minimal />
      <main className="mx-auto flex max-w-[820px] flex-col gap-10 px-6 pb-24 pt-32 md:px-8">
        <div className="flex flex-col gap-3">
          <h1 className="m-0 text-[clamp(32px,3.6vw,44px)] font-black">隱私權政策</h1>
          <p className="m-0 text-sm text-[#8E8E93]">最後更新：{UPDATED}</p>
        </div>
        <div className="flex flex-col gap-9 text-base leading-[1.85] text-[#C7C7CC] [&_a]:underline [&_a]:underline-offset-4 [&_li]:mb-1.5 [&_p]:m-0 [&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-6">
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
