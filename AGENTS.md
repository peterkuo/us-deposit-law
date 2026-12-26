# us-deposit-law 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes us-deposit-law`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與地區限定（Beta v001）

- **地區分類**：依 `webapp-kit/languages.md` 歸類為 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`US`**（公開清單 `webApps` 需標記 `data-region="US"`）。
- **介面語系（Beta 期授權範圍）**：介面與試算結果／書信僅提供美國當地英文（`en` / `en-US` 美式英文與法律術語），免硬翻 18 語介面；公開清單用的 `tools/directory-names.json` 仍須填齊 18 語系簡短名稱（並註明適用美國地區），讓 `webApps` 可直接批次收錄。轉正移除 `Beta` 標記前依 `languages.md` 評估是否補齊 18 語系說明 UI 與執行 5 角色黑盒假人驗貨（Persona QA）。
- **Beta 標記**：頁首版號旁顯示低調的 `v001 · Beta · by TaiOne`；`version.js` 維持 `const RELEASE = 'v001';` 供共用發布與目錄工具解析。
- **隱私與免責底線**：所有租屋日期、金額、姓名與地址 100% 留在本機 `localStorage` 與記憶體；網址片段僅支援 `#state=XX`，絕不把個資寫入網址或統計；結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律意見」與州法典來源。
