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

## v003 本機候選

phase6 BR-MEI-DAS-P1-001 ytd 與 ytdRange 以合法欄位值對齊，維持原步距 500，原例 150000 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/br-mei-das.json。未提交、發布或獨立驗收。

## v003 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）

- **前導法規檢核**：`check-law-spec.mjs br-mei-das --require-r0-verified` → PASS（`R0-VERIFIED`，2 官方來源 + 5 spot checks）。
- **單一引擎產物**：以 `docs/LAW-SPEC.md` 與 Receita Federal 官方依據撰寫 `tools/calculator-kit/descriptor.json`（涵蓋 `2025` / `2026` 半開區間 `ruleSets`：`br-mei-2025` R$ 1,518 / `br-mei-2026` R$ 1,621）與獨立手算 `tools/oracles/index.json`（32 組獨立 Oracle + R230 `amount`/`fields`/`boundaries` 探針），透過 `regional-calc.mjs --upgrade br-mei-das` 編譯安裝 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
- **`calc.js` 薄轉接**：100% 委派 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 計算，零重複公式；匯出標準 `LAW_META`（`reviewDue: "2027-01-15"`、`timeZone: "America/Sao_Paulo"`）與 `getLawReviewNotice()` 驅動非阻斷黃條 `#lawReviewBanner`（R130/R196），`stability-lint --strict` 降為 **0 error / 0 warn**。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：三大業態 DAS-MEI（`commerce`/`services`/`both`）、2026/2025 雙年度切換、開立月比例（0/1/2..12）、+20% 溯及轉出四段狀態、phase6 `syncAmountRange`（步距 500 對齊）、`(A)` 類 `pt`/`en`＋`#language` 置於 `?` 彈窗、R053 `#share`/`#moreApps`/`#feedback`、`br-mei-das.language`、離線單檔與 SW 快取（已納入 `calc-kit.js` 與 `calc-descriptor.js`）。
  - `improved`：BigInt 分（centavos）精確運算、嚴格原始字串驗證與無效輸入撤回結果（`#ytdError`＋停用複製）、`br-mei-das.state.v1` ↔ `v2` 非破壞遷移與雙向無損回退鏡像（保留損壞／未來 schema 不覆寫）、`LAW_META` 與 `reviewDue` 黃條、手機端 `#limitSvg` 放大標註（`viewBox="0 0 420 96"`）與虛線間距優化。
- **全套驗收**：
  - 三方對拍（舊引擎 × 新引擎 × 32 獨立 Oracle）：**1,156 / 1,156 一致**、3,468 性質不變量 0 失敗、50 組變形測試全過、雙向回退演練 `ok`、6/6 領域突變攔截。
  - `node --test tools/verify.mjs`：**23 / 23 PASS**（保留原 19 項＋新增 4 項引擎/遷移/邊界/不變量測試）。
  - `node tools/verify-calc-app.mjs br-mei-das --require-law-spec --smoke`：**PASS**（32 Oracles、5 R230 probes、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` **8/8 gates**）。
  - 桌機 `1280×800` 與手機 `390×844` CDP 實機截圖＋`file://offline.html` 驗證：ALL PASS（0 error、0 溢位、0 SVG 裁切）；評審團 2.1 自評 **94 / 100**（0 P0 / 0 P1）。
- **版本與發布**：延續 `v003`（對 `origin/main` 之 `v002` 正常進版），準備提交推送並投遞 `directory-queue`。
