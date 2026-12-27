# br-mei-das 接手紀錄

## 專案定位與地區標記
- **產品名稱**：BR MEI DAS & Limit Check（中文：巴西 MEI 微型創業與 DAS；葡文：MEI DAS e Limite (Brasil)）
- **Slug / 預定 Repo**：`br-mei-das` / `peterkuo/br-mei-das`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（Brazil；公開清單 `webApps` 投遞標記為 `data-region="BR"`）。
- **語系政策**：產品內文 UI 支援 `[pt, en]`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註巴西（Brazil / BR）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩組白名單外部連結，皆位於「？」彈窗底部；`#share` 依 R053 置於「？」彈窗頂端，主頁零導流雜訊。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-mei-das --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-mei-das
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機 `git init -b main` 與乾淨 `git commit`（`v001 · Beta`），尚未建倉與推送。待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，嚴禁開發對話搶跑 `gh repo create`）。
- **預定 GitHub 儲存庫**：`https://github.com/peterkuo/br-mei-das`（Public，主分支 `main`）
- **預定 Pages 正式網址**：`https://peterkuo.github.io/br-mei-das/`（`main` `/` 根目錄部署，HTTPS 強制，公開清單需帶 `data-region="BR"` 與 `Beta` 標籤）
- **Local 測試清單**：已透過 `catalog.mjs --add br-mei-das "BR MEI DAS & Limit Check"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` R$ 81,000／開立月比例／20% 超額邊界與 2025–2026 DAS-MEI 數學驗證、`(A)` 類 `pt`+`en` 語系回退、18 語系 `directory-names.json`、雙導流與離線白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-mei-das --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-mei-das`：PASS（5/5 gates，已於 concurrency-gate 保護下完成並釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`pt`/`en`、`file://offline.html`、開立月比例計算／>20% 溯及狀態／Reset+Undo／`?` 彈窗 `#share` 與 `#moreApps`／2025–2026 年份切換）：ALL PASS（0 溢位、0 遮擋、按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：
  - 巴西 LC 123/2006 標準 MEI 年營收上限 **R$ 81,000**（開立首年按開張月份比例計算：`R$ 6,750 × 營業月數`）。
  - **20% 超額門檻**：超過上限 ≤ 20%（全年度 R$ 97,200 以內）隔年 1 月 1 日起轉出並於 DASN-SIMEI 補繳 *DAS complementar*；超過 20% 則**溯及該年 1 月 1 日（或開立月）**轉為一般 Simples Nacional (ME) 並計收 Selic 利息與罰鍰。
  - **每月 DAS-MEI（次月 20 日到期）**：2026 基本工資 **R$ 1,621**（5% INSS = R$ 81.05，含 ICMS/ISS 後為 R$ 82.05 / R$ 86.05 / R$ 87.05）；2025 基本工資 **R$ 1,518**（5% INSS = R$ 75.90，含稅後為 R$ 76.90 / R$ 80.90 / R$ 81.90）。

## 已知限制與下一步
- 僅涵蓋一般 MEI（R$ 81,000 上限、5% INSS）；MEI Caminhoneiro（12% INSS、R$ 251,600 上限）於「？」說明註明另案適用，不混入主介面。
- 下一步：由「**GH 發布員**」依序完成 `gh repo create`、推送 `main`、啟用 Pages、線上驗收並投遞 `directory-queue`（帶 `data-region="BR"`）；日後轉正移除 `Beta` 前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:21:23.891Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-mei-das（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-mei-das/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-mei-das --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
