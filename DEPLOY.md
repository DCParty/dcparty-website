# 上線部署建議

本專案為 Next.js + Notion 後台，上線時請依下列步驟操作。

---

## 一、Vercel 部署步驟

### 1. 程式推送到 GitHub

```bash
cd "/Users/dc_15/Cursor project"
git init
git add .
git commit -m "Initial commit"
```

到 [GitHub](https://github.com/new) 建立新 repo（例如 `dcparty-website`），不要勾選「Add .gitignore」以免覆蓋現有設定。然後：

```bash
git remote add origin https://github.com/你的帳號/dcparty-website.git
git branch -M main
git push -u origin main
```

（若專案已是 git repo，只要 `git push` 即可。）  
**注意**：`.env.local` 應已在 `.gitignore`，不會被推送。

### 2. 在 Vercel 建立專案

1. 打開 [vercel.com](https://vercel.com)，用 GitHub 登入。
2. 點 **Add New…** → **Project**。
3. 從列表選剛推送的 repo（例如 `dcparty-website`），點 **Import**。
4. **Framework Preset** 保持 **Next.js**，**Root Directory** 維持空白，直接點 **Deploy**（先不設環境變數沒關係，第一次會建置失敗或首頁缺資料，補完變數後再 Redeploy 即可）。

### 3. 設定環境變數

1. 專案頁左側 **Settings** → **Environment Variables**。
2. 從本機 `.env.local` 複製以下變數，在 Vercel 逐筆新增（Name / Value），環境選 **Production**（必要時也勾選 Preview）：
   - `NOTION_API_KEY`
   - `NOTION_DATABASE_ID`
   - `NOTION_DATABASE_ID_A`、`NOTION_DATABASE_ID_B`、`NOTION_DATABASE_ID_C`、`NOTION_DATABASE_ID_D`、`NOTION_DATABASE_ID_E`、`NOTION_DATABASE_ID_F`
   - `NOTION_DATABASE_ID_CONTACT`
   - `NOTION_DATABASE_ID_H`（部落格 H) DCParty_Blog，選用）
   - `NOTION_DATABASE_ID_I`（客戶見證 I) 客戶評價，選用）、`NOTION_DATABASE_ID_J`（合作品牌 J) 跑馬燈，選用）
   - `NOTION_DATABASE_ID_K`（常見問題 K) FAQ 摺疊面板，選用）
   - **`NEXT_PUBLIC_SITE_URL`**（建議設定）：正式網址，未設定時預設為 `https://www.dcparty.co`。用於 sitemap、robots、Open Graph、JSON-LD，以及 `/api/assess` 的同源檢查。若日後更換網域，務必改這個值，否則表單會被擋下。
3. 存檔後到 **Deployments** → 最新一次部署右側 **⋯** → **Redeploy**，讓新變數生效。

### 4. 自訂網域（選用）

**Settings** → **Domains** → 輸入你的網域，依畫面指示到 DNS 加上 CNAME 或 A 紀錄即可，HTTPS 由 Vercel 自動處理。

---

## 二、環境變數清單（必設）

在託管平台的 **Environment Variables** 中設定，**不要**把 `.env.local` 提交到 git。

| 變數 | 說明 |
|------|------|
| `NOTION_API_KEY` | Notion Integration Secret |
| `NOTION_DATABASE_ID` | 作品集（C） |
| `NOTION_DATABASE_ID_A` ～ `NOTION_DATABASE_ID_F` | 全站設定、服務、作品集、定價、社群、導覽 |
| `NOTION_DATABASE_ID_CONTACT` | 聯絡表單（G），表單送出寫入此資料庫 |
| `NOTION_DATABASE_ID_H` | 部落格（H) DCParty_Blog），/blog 列表與文章內文來源，選用 |
| `NOTION_DATABASE_ID_I` | 客戶見證（I) 客戶評價），首頁輪播好評，選用 |
| `NOTION_DATABASE_ID_J` | 合作品牌（J) 合作品牌），信任區的合作品牌名單（只顯示文字），選用 |
| `NOTION_DATABASE_ID_K` | 常見問題（K) FAQ），合作方案下方摺疊面板，選用 |

### 2026 改版新增（/assess 評估表單、追蹤碼）

| 變數 | 說明 |
|------|------|
| `CALENDLY_URL` | 15 分鐘評估的 Calendly 活動網址，選用；未設定時使用 `src/lib/site-config.ts` 的 `DEFAULT_CALENDLY_URL`。**改了要重新部署** |
| `CALENDLY_PROJECT_URL` | 獨立專案諮詢（Q4 選 D）用的 Calendly 活動網址，選用；未設定時沿用 `CALENDLY_URL` |
| `LEAD_NOTIFY_WEBHOOK_URL` | 每筆名單送出時 POST 一份 JSON（含 `text`、`content`、`priority`、`lead`），Slack／Discord／Zapier／Make 皆可接。S 級熱單訊息以【立即聯繫｜24 小時內】開頭並帶 `priority: true`，選用但強烈建議 |
| `NOTION_DATABASE_ID_LEADS` | 評估名單寫入的 Notion 資料庫，選用；未設定時寫入 `NOTION_DATABASE_ID_CONTACT` |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel ID（純數字），選用。**改了要重新部署** |
| `NEXT_PUBLIC_GA_ID` | GA4 評估 ID，選用；未設定時沿用原本的 `G-21SELK56GY`。**改了要重新部署** |

> `/api/assess` 只接受來自正式網址（`NEXT_PUBLIC_SITE_URL`，未設定時為 `https://www.dcparty.co`，含／不含 www）與 `*.vercel.app` 的送出。Notion 與 webhook 兩者都沒設定時，表單會回覆「暫時無法送出」。

### 名單分級規則

Q4 選項在畫面上依序顯示為 A、B、C、D，對應內部代碼 `tier_A`（Starter／Growth／Scale）、`tier_B`（Flagship）、`tier_D`（單次方案）、`tier_C`（低於門檻）。下表用內部代碼。

| 條件 | 標記 | 結果頁 |
|------|------|--------|
| Q4 為 `tier_D`，追問「想洽詢哪一種單次方案」選形象官網或進階官網 | `[官網建置詢價]` | 顯示 Calendly |
| Q4 為 `tier_D`，追問選單頁活動頁體驗 | `[活動頁體驗詢價]` | 顯示 Calendly |
| Q4 為 `tier_D`，追問選客製系統／其他專案 | `[獨立專案詢價]` | 顯示 Calendly |
| Q4 為 `tier_C` | `[低預算分流]` | 不顯示 Calendly，改導 LINE 與 hello@dcparty.co |
| Q4 為 `tier_A`／`tier_B`，且 Q2 選 opt_1 或 opt_2 | `[B級待評估名單]` | 顯示 Calendly |
| Q4 為 `tier_A`／`tier_B`，Q2 選 opt_4～opt_6，且 Q5 選 time_1／time_2 | `[S級熱單]` | 顯示 Calendly＋優先通知 |
| 其餘 `tier_A`／`tier_B` | `[A級合格名單]` | 顯示 Calendly |

URL 預選：`?type=website`、`?type=website_pro`、`?type=pilot`、`?type=project` → `tier_D` 並預選對應的單次方案項目；`?plan=starter`、`?plan=growth`、`?plan=scale` → `tier_A`；`?plan=flagship` → `tier_B`。方案、單次方案項目與入口都會寫進名單備註。`?type=pilot_case` 是活動頁案例合作價（分級同 `[活動頁體驗詢價]`，備註會寫明項目），名額在 `src/lib/offer.ts`：**每成交一家把 `slotsLeft` 減 1，改成 0 即全站下架並恢復 NT$18,800**。從活動頁設計服務頁（`/landing-page`）進來的連結另帶 `&from=landing-page`，備註的「入口」會寫明，方便比較哪個頁面帶來名單。

### 追蹤事件

- `/assess` 送出成功：GA4 `Lead`、Meta `Lead`（參數 `lead_level`、`content_category`，不含個資）。
- Calendly 預約完成（`calendly.event_scheduled`）：GA4 `Schedule`、Meta `Schedule`。
- GA4 後台可把 `Lead` 標為關鍵事件；若要沿用 GA4 建議事件名稱，可在 GA4「修改事件」把 `Lead` 對應成 `generate_lead`。

### Notion 欄位（全部選用，沒有也不會壞）

**名單資料庫**（`NOTION_DATABASE_ID_LEADS` 或聯絡表單資料庫）必備：`姓名`（標題）、`Email`、`電話`、`需求說明`、`處理狀態`（選項含「待處理」）。可加 `名單分級`（單選：S級熱單、A級合格名單、B級待評估名單、低預算分流、官網建置詢價、活動頁體驗詢價、獨立專案詢價）方便篩選。**新增**「活動頁體驗詢價」選項（取代舊的「AI體驗包詢價」）：Notion 通常會在第一筆寫入時自動建立；若寫入失敗，系統會改用不含分級的寫法，名單不會遺失（建議仍先在 Notion 手動加好）。

**作品集資料庫**（`NOTION_DATABASE_ID`）可新增以下欄位，首頁「整合型實戰案例」會自動使用：

| 欄位 | 類型 | 用途 |
|------|------|------|
| `首頁精選` | 核取方塊 | 勾選的作品優先出現在首頁（取前 3 件） |
| `案例標籤` | 單選：`真實專案`／`概念示範 Demo` | 卡片上的專案性質標籤；未填時，GitHub／含 demo、clone、概念、練習、示範字樣者判為 Demo |
| `產業` | 文字 | 卡片產業標籤 |
| `交付套組` | 文字（以頓號或逗號分隔） | 例如「官網、社群視覺、活動頁」 |
| `交付亮點` | 文字 | 一句話成果或亮點 |
| `廣告樣片` | 網址或檔案 | 卡片上「社群短影音」分頁 |
| `廣告視覺` | 網址或檔案 | 卡片上「社群視覺」分頁 |

> 廣告樣片與視覺建議填外部網址（Cloudinary、YouTube 等）。直接上傳到 Notion 的檔案連結約 1 小時失效，可能在頁面快取期間破圖。

首頁信任區的合作品牌牆**只顯示品牌名稱文字**（不放 Logo 圖檔）。名單優先用合作品牌資料庫（J）；沒有資料時，才用作品庫中「案例標籤」**明確填了**`真實專案`的作品名稱（沒填標籤的作品不會上牆，自家品牌影製所／DC Film School 也排除）。**只放確認合作過、可公開的真實客戶；練習作與概念示範一律不放。**

---

## 三、除錯 API 已關閉

`/api/notion-debug` 僅在 **NODE_ENV=development** 時可存取，正式環境會回傳 404，無需手動刪除檔案。

---

## 四、聯絡表單（選用）

- 首頁的主要轉換入口已改為 `/assess` 評估表單（`POST /api/assess`），內建同源檢查、單一 instance 限流（每 IP 每分鐘 3 次）與 honeypot。
- 舊的 `POST /api/contact` 仍保留，寫入 `NOTION_DATABASE_ID_CONTACT`。
- 若擔心濫用，可之後再加：Vercel 邊緣的 rate limit、或 Cloudflare Turnstile。

---

## 五、部署後檢查

1. 首頁各區塊正常顯示：Hero、三大引擎互動示範、整合案例、比較表、合作流程、定價（含方案配對與交付單位說明）、FAQ。
2. 到 `/assess` 走完一次（可用自己的資料），確認：Notion 名單庫新增一筆、標題帶分級標記；webhook 收到通知；結果頁出現 Calendly。
3. 到 `/assess?type=website`、`/assess?type=website_pro`、`/assess?type=pilot`、`/assess?type=project`，確認第 4 題都已預選「單次方案」與對應項目（直接開 `/assess` 選單次方案時，必須先選項目才能下一步），送出後分別標記為 `[官網建置詢價]`、`[官網建置詢價]`、`[活動頁體驗詢價]`、`[獨立專案詢價]`；`?plan=starter`／`growth`／`scale` 預選 A、`?plan=flagship` 預選 B。
4. `/landing-page`（活動頁設計服務頁）：切換產業與「官網首頁／活動頁」、點五個區塊、輸入檔期日期都有反應；從這頁按「預約活動頁體驗」送出的名單，備註入口為「活動頁設計服務頁」。價格與方案內容讀取 `src/components/home/data.ts`，改首頁定價會一起更新。
5. 不勾同意框時無法送出；`/privacy` 可正常開啟。
6. 舊網址回 301：`/subscribe` → `/#pricing`、`/services`（含子頁）→ `/#engines`、`/portfolio`、`/works` → `/#work`、`/about`、`/contact`、`/projects/*` → `/`。
7. GA4 即時報表與 Meta 事件管理工具可看到 `Lead`；完成一次 Calendly 預約後可看到 `Schedule`。
8. 確認 `https://你的網域/api/notion-debug` 回傳 404（表示正式環境已關閉除錯）。

**Notion 內容同步**：首頁、部落格列表與作品頁設定「每小時再驗證」（ISR，`revalidate = 3600`）。在 Notion 修改內容後，最慢約 1 小時反映到網站，無需重新部署。若希望立刻看到變更，可到 Vercel Deployments 手動 **Redeploy**。

---

## 六、本機建置測試

上線前可先本地跑一次正式建置與啟動：

```bash
npm run build
npm run start
```

在 `http://localhost:3000` 檢查畫面與表單，與上線行為一致再部署。
