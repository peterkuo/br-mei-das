# LAW-SPEC: Brazil 2026 MEI Monthly DAS Contribution (`br-mei-das`)

## 1. Metadata & Effective Window
- **App Slug**: `br-mei-das`
- **Jurisdiction**: Brazil (BR — Receita Federal / Portal do Empreendedor)
- **Statute / Scheme**: Complementary Law No. 123/2006 — 2026 MEI DAS (5% of R$1,621 Min Wage = R$81.05 INSS + R$1 ICMS / R$5 ISS; R$81,000 Annual Revenue Cap)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); exact statutory 2-decimal amounts (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministério da Fazenda / Receita Federal (Gov.br) | DAS-MEI 2026 — Salário Mínimo R$1.621,00 (INSS 5% = R$81,05 + ICMS R$1 / ISS R$5) | https://www.gov.br/empresas-e-negocios/pt-br/empreendedor |
| S2 | Presidência da República (Planalto) | Lei Complementar nº 123/2006 Art. 18-A (Limite de Faturamento Anual MEI R$81.000) | https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `activityType` | enum | `comercio_industria` \| `servicos` \| `misto` | `servicos` | Determines fixed municipal/state tax add-on (`+R$1` ICMS, `+R$5` ISS, or `+R$6` both). |
| `annualRevenueBrl` | number | `>= 0` | `60000` | Annual gross revenue checked against the `R$ 81,000.00` MEI cap. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **INSS Base (5% of 2026 Minimum Wage `R$ 1,621.00`)**: **`R$ 81.05`**.
2. **Monthly DAS-MEI Totals (2026)**:
   - Comércio e Indústria (`+R$ 1.00` ICMS): **`R$ 82.05`**
   - Prestação de Serviços (`+R$ 5.00` ISS): **`R$ 86.05`**
   - Comércio e Serviços / Misto (`+R$ 1.00` ICMS + `R$ 5.00` ISS): **`R$ 87.05`**
3. **Annual Revenue Cap**: **`R$ 81,000.00`** (`R$ 6,750.00/month`).

### 3.3 Exact Calculation Algorithm
```text
inss = round2(1621.00 * 0.05) # 81.05
icms = (activityType in ('comercio_industria', 'misto')) ? 1.00 : 0.00
iss = (activityType in ('servicos', 'misto')) ? 5.00 : 0.00
monthlyDasBrl = round2(inss + icms + iss)
withinMeiCap = (annualRevenueBrl <= 81000)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 Comércio/Indústria -> R$81.05 + R$1.00 = R$82.05/mo)**: `activityType=comercio_industria, annualRevenueBrl=60000, monthlyDasBrl=82.05, withinMeiCap=true` (S1).
2. **Case 2 (2026 Serviços -> R$81.05 + R$5.00 = R$86.05/mo)**: `activityType=servicos, annualRevenueBrl=60000, monthlyDasBrl=86.05, withinMeiCap=true` (S1).
3. **Case 3 (2026 Misto -> R$81.05 + R$1.00 + R$5.00 = R$87.05/mo)**: `activityType=misto, annualRevenueBrl=60000, monthlyDasBrl=87.05, withinMeiCap=true` (S1).
4. **Case 4 (Annual revenue R$81,000 exact cap -> within MEI limit)**: `activityType=servicos, annualRevenueBrl=81000, withinMeiCap=true` (S2).
5. **Case 5 (Annual revenue R$90,000 exceeds R$81,000 -> exceeds MEI cap)**: `activityType=servicos, annualRevenueBrl=90000, withinMeiCap=false` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil 2026 DAS-MEI values (min wage R$1,621 -> INSS R$81.05 -> R$82.05/R$86.05/R$87.05) and R$81,000 cap across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (2026 default R$1,621 min wage, INSS R$81.05, DAS R$82.05/86.05/87.05, R$81k cap); upgraded to R0-VERIFIED. | S1, S2 |
