# BR MEI DAS & Limit Check

**Brazil MEI (Microempreendedor Individual) revenue cap, 20% excess trigger, and monthly DAS-MEI calculator** — works offline on phones, tablets, and desktops with zero server uploads.

- **Live site (pending GH publisher)**: `https://peterkuo.github.io/br-mei-das/`
- **App directory**: `https://peterkuo.github.io/webApps/`
- **License**: MIT (`LICENSE`)

## What It Calculates

- **Proportional MEI Revenue Cap (LC 123/2006)**: R$ 81,000/year (R$ 6,750/month prorated by CNPJ opening month in the first year).
- **20% Excess Trigger**:
  - **≤ 20% excess (up to R$ 97,200 full year)**: Next-year *desenquadramento* (Jan 1) + *DAS complementar* at DASN-SIMEI; keep paying regular monthly DAS through December.
  - **> 20% excess (above R$ 97,200 full year)**: Retroactive *desenquadramento* back to January 1 (or opening month) under Simples Nacional (ME) with Selic interest and penalties.
- **Monthly DAS-MEI (due 20th of next month)**:
  - **2026** (*Salário Mínimo* R$ 1,621.00 → 5% INSS = R$ 81.05): Commerce/Ind. **R$ 82.05** (+R$ 1 ICMS) · Services **R$ 86.05** (+R$ 5 ISS) · Mixed **R$ 87.05** (+R$ 6).
  - **2025** (*Salário Mínimo* R$ 1,518.00 → 5% INSS = R$ 75.90): Commerce/Ind. **R$ 76.90** · Services **R$ 80.90** · Mixed **R$ 81.90**.

## Languages, Platform & Privacy

- **Applicable region**: Brazil (`BR` — (A)-class region-specific app).
- **UI languages**: Portuguese (`pt`) and English (`en`); unsupported primary browser languages fall back to `en`.
- **Add to Home Screen & Offline**: Works as an installable PWA (Safari / Chrome) and exports a standalone zero-CDN `offline.html` (`Ctrl+S` / `⌘S`).
- **Privacy**: All revenue inputs and settings stay strictly in local `localStorage`. On the official GitHub Pages host only, [GoatCounter](https://www.goatcounter.com/help/privacy) records aggregate page views without URL parameters or user inputs.

## Disclaimer

Local estimate only based on Brazilian 2025–2026 MEI constants. Not official tax, legal, or accounting advice. Always verify with your accountant or the official Portal do Empreendedor / PGMEI.

## Local Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
