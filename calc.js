/* Single-engine calc.js backed by calculator-kit (calc-kit.js + calc-descriptor.js).
 * Source of truth: tools/calculator-kit/descriptor.json.
 * Zero duplicated statutory arithmetic; preserves legacy br-mei-das exports & LAW_META (R130/R196).
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.brMeiDasCalc = api;
  if (typeof globalThis !== 'undefined' && typeof module !== 'object') {
    for (const [k, v] of Object.entries(api)) {
      root[k] = v;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, root => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('br-mei-das: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    language: 'br-mei-das.language',
    stateV1: 'br-mei-das.state.v1',
    stateV2: 'br-mei-das.state.v2'
  });

  const EVAL_DATE_BY_YEAR = Object.freeze({
    '2025': '2025-06-01',
    '2026': '2026-06-01'
  });

  const VALID_ACTIVITIES = Object.freeze(['commerce', 'services', 'both']);

  function minorToMajor(minor) {
    if (typeof minor === 'bigint') {
      const n = Number(minor);
      if (!Number.isSafeInteger(n)) {
        throw new RangeError('Minor unit exceeds safe integer range: ' + minor.toString());
      }
      return n / 100;
    }
    return Number(minor) / 100;
  }

  const MEI_ANNUAL_CAP = minorToMajor(BigInt(DESC.params.br2026.annualCapMinor));
  const MEI_MONTHLY_CAP = minorToMajor(BigInt(DESC.params.br2026.monthlyCapMinor));
  const EXCESS_RATIO = Number(DESC.params.br2026.excessRatioPct) / 100;
  const MIN_WAGE_BY_YEAR = Object.freeze({
    '2026': minorToMajor(BigInt(DESC.params.br2026.minWageMinor)),
    '2025': minorToMajor(BigInt(DESC.params.br2025.minWageMinor))
  });
  const MAX_YTD_REVENUE = minorToMajor(BigInt(DESC.params.br2026.maxYtdMinor));

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeConfig(input = {}) {
    const safe = input && typeof input === 'object' ? input : {};
    const activity = VALID_ACTIVITIES.includes(safe.activity) ? safe.activity : 'services';
    const rawMonth = Number(safe.openingMonth);
    const openingMonth = Number.isInteger(rawMonth) && rawMonth >= 0 && rawMonth <= 12 ? rawMonth : 0;
    const ytdRevenue = Math.round(clampNumber(safe.ytdRevenue, 0, MAX_YTD_REVENUE, 52000) * 100) / 100;
    const taxYear = String(safe.taxYear) === '2025' ? '2025' : '2026';
    return { activity, openingMonth, ytdRevenue, taxYear };
  }

  function formatMajorForEngine(amount) {
    return (Math.round(amount * 100) / 100).toFixed(2);
  }

  function parseYtdRevenueStrict(raw) {
    if (raw === undefined || raw === null) return { status: 'missing', value: null, minor: null };
    const text = typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : String(raw);
    const parsed = CK.parseStrictInputNumber(text, {
      digits: DESC.format.moneyDigits,
      decimal: DESC.format.decimal,
      group: DESC.format.group,
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: BigInt(DESC.params.br2026.maxYtdMinor)
    });
    if (parsed.status !== 'ok') return { status: parsed.status, value: null, minor: null, reason: parsed.reason };
    return { status: 'ok', value: minorToMajor(parsed.value), minor: parsed.value, reason: null };
  }

  function getLawReviewNotice(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function evaluateStrict(rawInput = {}, options = {}) {
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, status: 'invalid', errorField: 'ytdRevenue', reason: 'invalid-input', actionsAllowed: false };
    }
    const year = rawInput.taxYear !== undefined ? String(rawInput.taxYear) : '2026';
    const evalDate = options.evaluationDate !== undefined
      ? options.evaluationDate
      : (EVAL_DATE_BY_YEAR[year] || '2026-06-01');
    const res = engine.evaluate({
      activity: rawInput.activity,
      openingMonth: rawInput.openingMonth !== undefined ? String(rawInput.openingMonth) : undefined,
      ytdRevenue: rawInput.ytdRevenue !== undefined ? String(rawInput.ytdRevenue) : undefined
    }, {
      evaluationDate: evalDate,
      now: options.now || new Date()
    });
    if (!res.actionsAllowed || !res.snapshot) {
      return {
        ok: false,
        status: res.status,
        errorField: res.errorField,
        reason: res.reason,
        actionsAllowed: false,
        reviewNotice: res.reviewNotice
      };
    }
    return {
      ok: true,
      status: 'ok',
      actionsAllowed: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice,
      outputs: res.snapshot.outputs,
      snapshot: res.snapshot
    };
  }

  function computeDas(activity, taxYear, options = {}) {
    const act = VALID_ACTIVITIES.includes(activity) ? activity : 'services';
    const year = String(taxYear) === '2025' ? '2025' : '2026';
    const evalDate = options.evaluationDate || EVAL_DATE_BY_YEAR[year];
    const res = engine.evaluate({
      activity: act,
      openingMonth: '0',
      ytdRevenue: '0.00'
    }, { evaluationDate: evalDate, now: options.now || new Date() });
    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error('br-mei-das DAS evaluation failed: ' + (res.reason || 'unknown'));
    }
    const out = res.snapshot.outputs;
    return {
      year: out.taxYear,
      minWage: minorToMajor(out.minWage),
      inss: minorToMajor(out.inss),
      icms: minorToMajor(out.icms),
      iss: minorToMajor(out.iss),
      total: minorToMajor(out.dasTotal)
    };
  }

  function computeMeiStatus(input = {}, options = {}) {
    const cfg = normalizeConfig(input);
    const evalDate = options.evaluationDate || EVAL_DATE_BY_YEAR[cfg.taxYear];
    const res = engine.evaluate({
      activity: cfg.activity,
      openingMonth: String(cfg.openingMonth),
      ytdRevenue: formatMajorForEngine(cfg.ytdRevenue)
    }, { evaluationDate: evalDate, now: options.now || new Date() });

    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error('br-mei-das evaluation failed: ' + (res.reason || 'unknown'));
    }

    const out = res.snapshot.outputs;
    const activeMonths = Number(out.activeMonths);
    const proportionalCap = minorToMajor(out.proportionalCap);
    const retroactiveTrigger = minorToMajor(out.retroactiveTrigger);
    const headroom = minorToMajor(out.headroom);
    const excessAmount = minorToMajor(out.excessAmount);
    const bufferTo20 = minorToMajor(out.bufferTo20);
    const monthlyPaceAvg = minorToMajor(out.monthlyPaceAvg);
    const utilizationPct = proportionalCap > 0 ? (cfg.ytdRevenue / proportionalCap) * 100 : 0;
    const excessPct = proportionalCap > 0 ? (excessAmount / proportionalCap) * 100 : 0;

    return {
      config: cfg,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice,
      activeMonths,
      proportionalCap,
      retroactiveTrigger,
      headroom,
      excessAmount,
      bufferTo20,
      utilizationPct,
      excessPct,
      withinMeiCap: out.withinMeiCap,
      status: out.status,
      das: {
        year: out.taxYear,
        minWage: minorToMajor(out.minWage),
        inss: minorToMajor(out.inss),
        icms: minorToMajor(out.icms),
        iss: minorToMajor(out.iss),
        total: minorToMajor(out.dasTotal)
      },
      monthlyPaceAvg
    };
  }

  function isValidPersistedState(raw, expectedSchemaVersion) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (expectedSchemaVersion !== undefined && raw.schemaVersion !== expectedSchemaVersion) return false;
    if (!VALID_ACTIVITIES.includes(raw.activity)) return false;
    if (!Number.isInteger(raw.openingMonth) || raw.openingMonth < 0 || raw.openingMonth > 12) return false;
    if (typeof raw.ytdRevenue !== 'number' || !Number.isFinite(raw.ytdRevenue) || raw.ytdRevenue < 0 || raw.ytdRevenue > MAX_YTD_REVENUE) return false;
    if (raw.taxYear !== '2025' && raw.taxYear !== '2026') return false;
    return true;
  }

  function transformV1ToV2(v1) {
    const normalized = normalizeConfig(v1);
    return {
      schemaVersion: 2,
      activity: normalized.activity,
      openingMonth: normalized.openingMonth,
      ytdRevenue: normalized.ytdRevenue,
      taxYear: normalized.taxYear
    };
  }

  function projectV2ToV1(v2) {
    if (!isValidPersistedState(v2, 2)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        activity: v2.activity,
        openingMonth: v2.openingMonth,
        ytdRevenue: v2.ytdRevenue,
        taxYear: v2.taxYear
      }
    };
  }

  function migrateAndLoadState(storage, defaults = { activity: 'services', openingMonth: 0, ytdRevenue: 52000, taxYear: '2026' }) {
    const fallback = normalizeConfig(defaults);
    try {
      const existingV2Raw = storage.getItem(STORAGE_KEYS.stateV2);
      if (existingV2Raw !== null) {
        let parsedV2;
        try {
          parsedV2 = JSON.parse(existingV2Raw);
        } catch {
          return { status: 'corrupt-v2-preserved', state: fallback, lockWrites: true };
        }
        if (typeof parsedV2?.schemaVersion === 'number' && parsedV2.schemaVersion > 2) {
          return { status: 'future-v2-preserved', state: fallback, lockWrites: true };
        }
        if (isValidPersistedState(parsedV2, 2)) {
          return { status: 'already-v2', state: normalizeConfig(parsedV2), lockWrites: false };
        }
        return { status: 'invalid-v2-preserved', state: fallback, lockWrites: true };
      }

      const rawV1 = storage.getItem(STORAGE_KEYS.stateV1);
      if (rawV1 === null) {
        return { status: 'empty', state: fallback, lockWrites: false };
      }
      let parsedV1;
      try {
        parsedV1 = JSON.parse(rawV1);
      } catch {
        return { status: 'invalid-v1-preserved', state: fallback, lockWrites: false };
      }
      if (!parsedV1 || typeof parsedV1 !== 'object' || Array.isArray(parsedV1)) {
        return { status: 'invalid-v1-preserved', state: fallback, lockWrites: false };
      }
      const candidateV2 = transformV1ToV2(parsedV1);
      if (!isValidPersistedState(candidateV2, 2)) {
        return { status: 'validation-failed-preserved', state: fallback, lockWrites: false };
      }
      const serialized = JSON.stringify(candidateV2);
      if (storage.getItem(STORAGE_KEYS.stateV2) === null) {
        storage.setItem(STORAGE_KEYS.stateV2, serialized);
        const readBack = storage.getItem(STORAGE_KEYS.stateV2);
        if (readBack !== serialized) {
          try {
            const concurrent = JSON.parse(readBack);
            if (isValidPersistedState(concurrent, 2)) {
              return { status: 'already-v2', state: normalizeConfig(concurrent), lockWrites: false };
            }
          } catch {}
          return { status: 'readback-mismatch-preserved', state: normalizeConfig(candidateV2), lockWrites: true };
        }
      }
      return { status: 'migrated', state: normalizeConfig(candidateV2), lockWrites: false };
    } catch {
      return { status: 'storage-error', state: fallback, lockWrites: false };
    }
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    EVAL_DATE_BY_YEAR,
    MEI_ANNUAL_CAP,
    MEI_MONTHLY_CAP,
    EXCESS_RATIO,
    MIN_WAGE_BY_YEAR,
    MAX_YTD_REVENUE,
    VALID_ACTIVITIES,
    normalizeConfig,
    parseYtdRevenueStrict,
    getLawReviewNotice,
    evaluateStrict,
    computeDas,
    computeMeiStatus,
    isValidPersistedState,
    transformV1ToV2,
    projectV2ToV1,
    migrateAndLoadState
  });
});
