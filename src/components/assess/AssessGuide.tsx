import Link from "next/link";
import { ASSESS_FAQS } from "@/lib/assess";
import { ACCENT_TEXT } from "@/lib/site-config";
import { CheckIcon } from "@/components/site/ui";

const FOR_WHO = [
  "官網看起來舊、很久沒更新，客人搜尋品牌時不太放心",
  "社群與廣告素材做不完，內部沒有專職設計或網頁人力",
  "廣告有人點，進到網站或活動頁之後卻很少人詢問",
  "想用固定月費處理官網維護與每月素材，不想再分頭外包",
] as const;

const STEPS = [
  { n: "1", title: "先填 5 題", body: "大約兩分鐘。我們會依你的品牌連結、廣告預算與痛點，判斷比較適合月訂、單次官網，還是活動頁。" },
  { n: "2", title: "選 15 分鐘時段", body: "符合條件的話，送出後就能直接挑線上會議時間。時段不合或日曆沒載入，也可以改走 Email 或官方 LINE。" },
  { n: "3", title: "會議裡確認方向", body: "我們會先看過你的現況，會議中講觀察與建議。適合再往下談報價與檔期；不適合也會直說。" },
] as const;

/** 評估頁表單下方的說明。讓 /assess 有足夠獨特內文與站內連結，而不只是一張表單。 */
export function AssessGuide() {
  return (
    <section className="border-t border-[#221F1E]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-16 px-6 py-20 md:px-8">
        <div className="flex max-w-[760px] flex-col gap-4">
          <p className="m-0 text-sm tracking-[0.12em]" style={{ color: ACCENT_TEXT }}>
            評估怎麼進行
          </p>
          <h2 className="m-0 text-[clamp(28px,3.2vw,40px)] font-black leading-[1.25]">先對過現況，再決定要不要合作</h2>
          <p className="m-0 text-base leading-[1.8] text-[#A1A1A6]">
            這 15 分鐘不是業務簡報。你先留下品牌連結與目前卡關的地方，我們會在會議前打開官網與社群看過一輪，會議中直接講可以先改什麼、比較適合哪一種合作方式。
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.n} className="flex flex-col gap-3 rounded-[18px] border border-[#2B2827] bg-[#0E0E0E] p-6">
              <span className="text-sm font-bold" style={{ color: ACCENT_TEXT }}>
                步驟 {step.n}
              </span>
              <h3 className="m-0 text-xl font-black">{step.title}</h3>
              <p className="m-0 text-[15px] leading-[1.75] text-[#A1A1A6]">{step.body}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-4">
            <h2 className="m-0 text-2xl font-black">比較適合先約評估的情況</h2>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {FOR_WHO.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-[1.7] text-[#D8D8DC]">
                  <CheckIcon size={16} className="mt-1 flex-none text-[#E47057]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4 rounded-[18px] border border-[#2B2827] bg-[#0E0E0E] p-6">
            <h2 className="m-0 text-2xl font-black">想先自己看看也可以</h2>
            <p className="m-0 text-[15px] leading-[1.75] text-[#A1A1A6]">若你還在蒐集資料，可以先看案例、方案與常見問題，準備好了再回來填表。</p>
            <div className="flex flex-col gap-2 text-[15px]">
              <Link href="/#work" className="text-white underline underline-offset-4">
                看整合案例
              </Link>
              <Link href="/#pricing" className="text-white underline underline-offset-4">
                看月訂方案與單次報價
              </Link>
              <Link href="/landing-page" className="text-white underline underline-offset-4">
                了解活動頁設計
              </Link>
              <Link href="/blog" className="text-white underline underline-offset-4">
                閱讀官網與素材相關文章
              </Link>
              <Link href="/#faq" className="text-white underline underline-offset-4">
                合作前常見問題
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <h2 className="m-0 text-2xl font-black">評估前常見問題</h2>
          <div className="flex flex-col">
            {ASSESS_FAQS.map((item) => (
              <div key={item.q} className="border-t border-[#2B2827] py-5 last:border-b">
                <h3 className="m-0 text-[17px] font-bold">{item.q}</h3>
                <p className="mb-0 mt-2 text-base leading-[1.75] text-[#A1A1A6]">
                  {item.q === "填寫的資料會怎麼用？" ? (
                    <>
                      只用在需求評估與後續聯繫。詳細蒐集目的與保存方式請見
                      <Link href="/privacy" className="mx-1 underline underline-offset-4">
                        隱私權政策
                      </Link>
                      。
                    </>
                  ) : (
                    item.a
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
