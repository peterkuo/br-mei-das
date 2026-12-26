'use strict';

// Brazil MEI (Microempreendedor Individual) regulatory constants (2025-2026).
// Standard MEI annual cap: R$ 81,000.00 (LC 123/2006), R$ 6,750.00/month prorated by opening month.
// 20% excess trigger: up to 120% (R$ 97,200 full year) = next-year desenquadramento + DAS complementar;
// above 120% = retroactive desenquadramento to January 1 (or opening month) under Simples Nacional (ME).
const MEI_ANNUAL_CAP = 81000;
const MEI_MONTHLY_CAP = 6750;
const EXCESS_RATIO = 1.2;
const INSS_RATE = 0.05;
const ICMS_TAX = 1.00;
const ISS_TAX = 5.00;

const MIN_WAGE_BY_YEAR = Object.freeze({
  '2026': 1621.00,
  '2025': 1518.00
});

const VALID_ACTIVITIES = Object.freeze(['commerce', 'services', 'both']);

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const activity = VALID_ACTIVITIES.includes(input.activity) ? input.activity : 'services';
  const rawMonth = Number(input.openingMonth);
  const openingMonth = Number.isInteger(rawMonth) && rawMonth >= 0 && rawMonth <= 12 ? rawMonth : 0;
  const ytdRevenue = Math.round(clampNumber(input.ytdRevenue, 0, 300000, 52000) * 100) / 100;
  const taxYear = input.taxYear === '2025' ? '2025' : '2026';
  return { activity, openingMonth, ytdRevenue, taxYear };
}

function computeDas(activity, taxYear) {
  const act = VALID_ACTIVITIES.includes(activity) ? activity : 'services';
  const year = taxYear === '2025' ? '2025' : '2026';
  const minWage = MIN_WAGE_BY_YEAR[year];
  const inss = Math.round(minWage * INSS_RATE * 100) / 100;
  const icms = act === 'commerce' || act === 'both' ? ICMS_TAX : 0;
  const iss = act === 'services' || act === 'both' ? ISS_TAX : 0;
  const total = Math.round((inss + icms + iss) * 100) / 100;
  return { year, minWage, inss, icms, iss, total };
}

function computeMeiStatus(input = {}) {
  const cfg = normalizeConfig(input);
  const activeMonths = cfg.openingMonth === 0 ? 12 : 13 - cfg.openingMonth;
  const proportionalCap = MEI_MONTHLY_CAP * activeMonths;
  const retroactiveTrigger = Math.round(proportionalCap * EXCESS_RATIO * 100) / 100;

  const headroom = Math.round((proportionalCap - cfg.ytdRevenue) * 100) / 100;
  const excessAmount = Math.round(Math.max(0, cfg.ytdRevenue - proportionalCap) * 100) / 100;
  const bufferTo20 = Math.round((retroactiveTrigger - cfg.ytdRevenue) * 100) / 100;
  const utilizationPct = proportionalCap > 0 ? (cfg.ytdRevenue / proportionalCap) * 100 : 0;
  const excessPct = proportionalCap > 0 ? (excessAmount / proportionalCap) * 100 : 0;

  let status = 'safe';
  if (cfg.ytdRevenue > retroactiveTrigger) {
    status = 'retroactive';
  } else if (cfg.ytdRevenue > proportionalCap) {
    status = 'excess20';
  } else if (cfg.ytdRevenue >= proportionalCap * 0.85) {
    status = 'near';
  }

  const das = computeDas(cfg.activity, cfg.taxYear);
  const monthlyPaceAvg = Math.round((proportionalCap / activeMonths) * 100) / 100;

  return {
    config: cfg,
    activeMonths,
    proportionalCap,
    retroactiveTrigger,
    headroom,
    excessAmount,
    bufferTo20,
    utilizationPct,
    excessPct,
    status,
    das,
    monthlyPaceAvg
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    MEI_ANNUAL_CAP,
    MEI_MONTHLY_CAP,
    EXCESS_RATIO,
    MIN_WAGE_BY_YEAR,
    VALID_ACTIVITIES,
    normalizeConfig,
    computeDas,
    computeMeiStatus
  };
}
