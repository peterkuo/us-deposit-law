# us-deposit-law 專案交接

## 產品定位與地區分類

- **產品名稱**：50-State Deposit Return Law（slug：`us-deposit-law`）
- **版本狀態**：`v001 · Beta`（頁首顯示 `v001 · Beta · by TaiOne`；`version.js` 為 `const RELEASE = 'v001';`）
- **地區分類**：依 `webapp-kit/languages.md` 為 **(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼為 **`US`**。公開清單 `webApps` 投遞資訊與列表列應標記 `data-region="US"`。
- **介面語系（Beta 期）**：僅提供美國當地英文（`en` / `en-US` 美式英文與法律術語），主頁免設語言選單（符合 R100）。公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用美國地區。
- **核心功能**：美國 50 州 + DC（共 51 轄區）住宅租屋押金返還法定期限（含 AZ 工作日與 FL/MT/IL/DC 等條件期限）、2×–3× 法定懲罰／沒收扣款權計算，以及可複製／列印 US Letter／下載 `.txt` 的正式州法條催告信（Demand Letter）產生器；100% 本機運作、零上傳、無外部 CDN。
- **免責與隱私**：結果區下方與「？」說明頁清楚標示「For local informational and estimation purposes only — not formal legal advice」與州法典依據；網址片段僅支援 `#state=XX`，不將姓名、地址或金額納入網址或 GoatCounter 統計。

## 施工前查核與適用條件

- **查核日期**：2026-12-26
- **依據規範**：`webapp-kit/AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`
- **主要裝置**：全裝置（行動裝置單手填寫與複製／分享優先；桌面採左右並排雙欄，並列印 `@media print` 專為 US Letter 最佳化）。
- **專案例外／暫緩**：
  - Beta 期介面僅維持美式英文（`en`），轉正移除 `Beta` 標記前須補齊 18 語系說明 UI 與通過 5 角色黑盒假人驗貨（Persona QA）。
  - 無 Siri 捷徑與多份安裝需求（單一工具即可透過 `Reset` 搭配 4.5s Undo 與匯出 `.txt` 處理多筆案件）。

## 本機預覽、測試與驗證結果

- **預覽與建置**：
  ```powershell
  Set-Location C:\projects\webApp\us-deposit-law
  node tools/prepare-preview.mjs
  node --test tools/verify.mjs
  node tools/preview.mjs
  ```
- **已通過自動化驗收（2026-12-26，對應最終程式與 `offline.html`）**：
  - `node tools/prepare-preview.mjs`：`Preview v001`
  - `node --test tools/verify.mjs`：**19/19 PASS**（含 51 轄區資料完整性、AZ 工作日與 CA 2× 懲罰運算、催告信產製、`offline.html` 單檔無外部連線與授權檢查、`sw.js` 快取一致性、GoatCounter 隱私隔離、`tools/directory-names.json` 18 語驗證、互動控件零孤兒）
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs us-deposit-law --strict`：**PASS（0 error, 0 warn）**
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs us-deposit-law`：**PASS（5/5 gates）**
  - 無頭 Edge CDP 桌面（`1280×800`）與手機（`390×844`）實測：零水平溢位、零裁切、全可見按鈕中心點 Hit-Test 通過且手機按鈕皆 ≥ `44×44px`、`Load sample dispute` → 切換州別 → `Reset` + `Undo` → `Help` 開關 → `file://` `offline.html` 互動全部正常且 0 `console.error`/`pageerror`。

## GitHub 建倉速率限制與一鍵補推指令

- **現況**：本機 `main` 分支已完成乾淨建置與驗證並準備提交；但 `webapp-kit/tools/gh-throttle.mjs` 處於 GitHub `createRepository` 次級速率限制冷卻中（`cooldownUntil: 2026-12-26T05:41:21.142Z`，即台灣時間 `2026-12-26 13:41:21`），故依規範保留乾淨本機 commit、不無限重試建倉。
- **公開目的地**：
  - 儲存庫：`https://github.com/peterkuo/us-deposit-law`（公開、`main` 根目錄部署 Pages）
  - 正式網址：`https://peterkuo.github.io/us-deposit-law/`
  - 公開清單標記：`data-region="US"`（並標示 `Beta`）
- **冷卻解除後一鍵補推與投遞佇列指令**（於 `2026-12-26T05:41:21Z` / `13:41:21` 之後執行）：

```powershell
node C:\projects\webApp\webapp-kit\tools\gh-throttle.mjs acquire --wait 90 --owner us-deposit-law-dev
if ($LASTEXITCODE -eq 0) {
  Set-Location C:\projects\webApp\us-deposit-law
  gh repo create peterkuo/us-deposit-law --public --source=. --remote=origin --description "50-state (+ DC) US security deposit return deadline lookup, 2x-3x penalty estimator, and Demand Letter generator." --homepage "https://peterkuo.github.io/us-deposit-law/"
  git push -u origin main
  gh api -X POST repos/peterkuo/us-deposit-law/pages -f build_type=legacy -f source[branch]=main -f source[path]=/
  node C:\projects\webApp\webapp-kit\tools\publish-app.mjs us-deposit-law --publish --queue
}
```

> **公關 `webApps` 收錄補充**：因 `us-deposit-law` 為新收錄且屬 (A) 類硬地區限定 + `Beta` 試作版，請 `webApps` 專屬窗口於 `flush` 時確認加上 `data-region="US"`（與 `Beta` 標籤）。

## 共用測試清單與統計

- **Local 測試清單**：已透過 `node tools/catalog.mjs --add us-deposit-law "50-State Deposit Return Law"` 登記於 `webapp-kit/catalog.local`（`webApps.html`），推送後再執行 `node tools/catalog.mjs --refresh`。
- **GoatCounter 瀏覽統計**：已配置為僅在 `https://peterkuo.github.io/us-deposit-law/` 線上可見頂層頁面計數一次（`/us-deposit-law/`），完全排除網址參數、片段與輸入內容。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T08:55:00.257Z
- **GitHub 儲存庫**：https://github.com/peterkuo/us-deposit-law（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/us-deposit-law/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs us-deposit-law --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
