# dcfilmschool.com SEO 外掛（dcfs-seo）

**目前版本：1.2.1**。安裝或更新：WordPress 後台「外掛 → 安裝外掛 → 上傳外掛」上傳 `dcfs-seo.zip`，出現「取代目前版本」時選取代。
下面 2026-12-18 的檢查報告是第一版時寫的，其中 mu-plugins／SSH 安裝方式已不使用。

## 1.2.1（2026-12-22）

- 主機的 nginx 會先把 `/article/標題` 301 成 `/標題/`，1.2.0 的外部舊網址轉址因此沒有觸發 → 只有一層的 404 網址也用標題去找文章。

## 1.2.0（2026-12-22）

全部是輸出時修正，不改資料庫裡的文章；停用外掛就會恢復原狀。

- 文章頁 `<!DOCTYPE html>` 前多出的 `<div id="reading-progress">` → 移進 `<body>`，瀏覽器不再用怪異模式排版。
- 內文的 `<h1>` 降成 `<h2>`（442 篇、共 1,768 個），一頁只留文章標題一個 `<h1>`。
- 首頁分頁：佈景主題每頁 9 篇、WordPress 主查詢每頁 10 篇，所以第 49～53 頁是 404 → 主查詢改成 9 篇。**佈景主題改篇數時，`DCFS_HOME_PER_PAGE` 要一起改。**
- 舊站連結 `/article/…`、`/preview/…`、`/backend/rainlab/…`：內文連結直接換成現在的文章網址；從外部進來的舊網址 301 到正確文章。標題改過的列在 `DCFS_OLD_TITLES`。**日後改文章標題時，把舊標題加進去，舊連結才不會斷。**
- 誤貼成舊後台網址、原始網址已遺失的 8 個連結：保留文字，拿掉連結。
- 頁尾 `https://dcparty.co` → `https://www.dcparty.co/`；內文連到 `dcfilms.tv` 的兩個舊網址 → 首頁與 `/about`。

外掛不處理：
- 內文圖片 alt（2,284 張）。抽樣看過，段落小標題多半不是圖片內容，自動套用會填錯，要看圖才能寫。
- 〈2017 坎城國際創意節〉上、下集的 3 個連結：這兩篇文章已不在站上（出現在文章 225、344）。
- 外部壞連結。

## 1.1.0（2026-12-22）

修正 1.0.0 的錯誤：
- 精選圖片 alt 被補成檔名（`img-1778…`）→ 改補文章標題；已有人工 alt 的不動。內文圖片的 alt 外掛**不處理**，要人工填。
- 帳號名稱仍可從 `/?author=1`、`/wp-json/wp/v2/users`、oEmbed 取得 → 三處都擋掉。

新增：
- 舊文 `og:image` 指向已失效的 `new.dcfilmschool.com` → 輸出時換成正式網域（資料庫沒有改動）。
- 文章沒有 meta description 時，自動取內文開頭（Yoast 手動填寫的優先）。
- 分類頁標題去掉英文「Archives」。
- Google 字型 CSS 原本下載兩次 → 合併成一次。

---

# dcfilmschool.com SEO／結構化資料／導流 DC Films

檢查日期：2026-12-18（看的是公開頁面：首頁、robots.txt、sitemap、一篇文章，另外看了 dcfilms.tv 首頁）

## 一、現況檢查結果

| # | 問題 | 嚴重度 | 本套件處理 |
|---|------|--------|-----------|
| 1 | **完全沒有結構化資料**（JSON-LD 0 筆）。Yoast SEO v27.4 有裝，但 schema 輸出被關掉了 | 高 | ✅ 補上 Organization、WebSite＋站內搜尋、Article、BreadcrumbList、CollectionPage |
| 2 | 跟 DC Films 只有頁尾一個「合作夥伴」連結，搜尋引擎看不出兩站的關係 | 高 | ✅ 文章內的情境式 CTA 連到 dcfilms.tv。兩個品牌是平行關係，所以 schema **不**宣告 DC Films 為母組織；如果兩者同屬一間登記公司，可以在設定區填 `DCFS_PARENT_ORG_*`，讓兩站都指向它 |
| 3 | 作者 sitemap 公開列出 `/author/info/`、`/author/dcfs-editor/`，等於把後台帳號名稱給人看（資安問題），而且是低價值頁面 | 中（資安） | ✅ 從 sitemap 移除，作者頁 301 導回首頁 |
| 4 | sitemap 收錄 `sample-page`（WordPress 預設範例頁）、`login`、`member-dashboard`、`member-welcome`、`wishlist-member` | 中 | ✅ 從 sitemap 移除並加上 noindex |
| 5 | 文章圖片約 4 成沒有 alt（抽查的那篇是 20 張裡有 8 張） | 中 | ✅ alt 空白的自動補文章標題（人工填過的不會被覆蓋） |
| 6 | 首頁的 **H1 是最新一篇文章的標題**，不是品牌名稱。H1 每天在變，首頁拿不到「影視教學／電影製作」這類主題的權重 | 中 | ❌ 這是佈景主題 `dcfilmschool` 寫死的，要改 `front-page.php` 或 `index.php`：品牌名稱改用 `<h1>`，文章標題降成 `<h2>` |
| 7 | 網站定位和內容對不上：title 寫「台灣影視教育平台」，description 寫「台灣最完整的電影製作知識平台」，但實際內容大多是影視新聞、影評與器材文，沒有課程 | 中 | ❌ 文案要你決定，建議見第四節 |
| 8 | 文章網址是很長的中文 slug，被百分比編碼後超過 200 字元 | 低 | ❌ **舊文章不要改**（會掉排名，還要逐篇做 301）。新文章在後台把 slug 改成短英文就好，例如 `canon-rf-24-70-review` |
| 9 | 作者全部是「影製所 小編」，沒有真人作者與簡介，影響 Google 的 E-E-A-T 評分 | 低 | ❌ 長期建議：器材、攝影類文章掛真人作者（例如 DC Films 的導演或攝影師），附上簡介，簡介再連到 DC Films |

## 二、安裝（Contabo VPS）

這個檔案是 **mu-plugin**：放進 `wp-content/mu-plugins/` 就會自動生效，不用到後台啟用，也不會被誤停用。

> 下面的 `root@你的VPS_IP` 和 `/var/www/dcfilmschool` 都是範例。WordPress 的實際路徑可以用 `grep -ri dcfilmschool /etc/nginx/sites-enabled/ /etc/apache2/sites-enabled/ 2>/dev/null` 找到。

1. 上傳檔案：

```bash
scp dcfs-seo.php root@你的VPS_IP:/tmp/dcfs-seo.php
```

2. SSH 進主機，放到 mu-plugins 並設定擁有者：

```bash
ssh root@你的VPS_IP
```

```bash
WP=/var/www/dcfilmschool && mkdir -p $WP/wp-content/mu-plugins && mv /tmp/dcfs-seo.php $WP/wp-content/mu-plugins/ && chown -R www-data:www-data $WP/wp-content/mu-plugins
```

3. **清快取（兩層都要清，不然看不到變化）**
   - WordPress 後台 → Performance（W3 Total Cache）→ Purge All Caches
   - Cloudflare 後台 → Caching → Purge Everything

4. 不想用指令的話：用 FileZilla 之類的 SFTP 工具連到 VPS，把檔案拖到 `wp-content/mu-plugins/`，效果一樣。

**移除**：刪掉這個檔案再清快取即可，不會留下任何資料庫設定。

## 三、裝完後怎麼驗證

1. 用 Google 複合式搜尋結果測試（https://search.google.com/test/rich-results ）測首頁跟任一篇文章，應該看得到 Article 與 Breadcrumb，而且沒有錯誤。
2. 打開「器材使用鏡頭分析」或「攝影剪輯音效」分類的任一篇文章，文末應該出現 DC Films 的 CTA 框；「影視新聞」分類的文章則**不應該**出現。
3. 打開 `https://dcfilmschool.com/wp-sitemap.xml`，裡面不應該再有 users 那一份。
4. 到 Google Search Console 重新提交 sitemap。
5. 約 2～4 週後回來看成效：
   - dcfilms.tv 的 GA4 → 流量開發 → 篩選 `utm_source = dcfilmschool`，按 `utm_content` 拆，就知道哪一類文章帶來最多人
   - dcfilmschool.com 的 GA4 → 事件 `dcfilms_cta_click`

## 四、要你決定的事

1. **兩個品牌的關係**：已確認是平行品牌，schema 不寫母子關係。如果兩者同屬一間登記公司，把公司名稱和官網填進 `dcfs-seo.php` 設定區的 `DCFS_PARENT_ORG_NAME`、`DCFS_PARENT_ORG_URL`，dcfilms.tv 那邊也要加上同一個 `parentOrganization`，Google 才會把兩站視為同一集團。
2. **網站定位文案**（對應第 7 點）。建議改成跟實際內容一致：
   - title：`DC Film School 影製所｜電影幕後、拍攝技巧與影視產業觀察`
   - description：`由影像製作團隊經營的影視媒體：拆解電影美術與攝影、器材實測、前製編劇與 AI 影像工具，給創作者與品牌的實戰知識。`
   - 在 Yoast → 設定 → 網站基本資料 修改，不用動程式。
3. **Logo 與社群帳號**：打開 `dcfs-seo.php` 開頭的設定區，填入 `DCFS_LOGO_URL` 和 `DCFS_SAME_AS`。有 Logo，Google 才比較會在搜尋結果顯示品牌圖示。

## 五、導流策略：要先有合理的預期

- **讀者和客戶不是同一群人**：影製所的讀者多半是學生與創作者，不是要發包影片的品牌主，所以 CTA 的轉換率會很低。這是正常的，不是 CTA 沒做好。
- 所以 CTA **只放在 7 個跟商業製作有關的分類**（攝影剪輯音效、前製編劇導演、短片動畫廣告MV、產業聚焦、器材、美術妝髮特效、AI 影像製作），每個分類用不同的文案，沒有全站統一的導流句子。全站放同一組錨點文字的連結，Google 可能會當成操縱連結。
- 影製所對 DC Films 真正的價值，與其說是直接導流，不如說是**主題相關的外部連結**：一個專門的影視媒體在相關文章裡連到 DC Films，有助於 DC Films 在「影片製作公司」這類關鍵字的權重。
- 真正能帶來客戶的做法是寫**以品牌主為讀者的文章**，例如「企業形象影片怎麼報價」「一支 30 秒廣告的製作流程」「募資影片要準備什麼」，發在影製所，文中再連到 dcfilms.tv 對應的作品頁（`/projects/...`）。這類文章不需要新增程式，直接寫就可以。
