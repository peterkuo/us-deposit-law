/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.usDepositLawCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('us-deposit-law: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "us-deposit-law-2024-2026",
    region: "US",
    taxYear: 2026,
    effectiveFrom: "2024-07-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "CA Civil Code § 1950.5 (AB 12), NY GOL § 7-108 (HSTPA), TX Prop. Code Ch. 92",
    officialUrl: "https://selfhelp.courts.ca.gov/guide-security-deposits-california",
    currency: "USD",
    timeZone: "America/Los_Angeles"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'us-deposit-law-state-v2',
    mirrorV2: 'us-deposit-law-mirror-v2',
    optIn: 'us-deposit-law-optin-v2',
    optInGen: 'us-deposit-law-optingen-v2',
    lang: 'us-deposit-law-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "state": "CA",
  "monthlyRentUsd": "3000",
  "isCaSmallLandlord": "false",
  "requestedDepositUsd": "3000",
  "moveOutDate": "2026-06-01"
});

  const PRESETS = Object.freeze({
  "caStandard": {
    "state": "CA",
    "monthlyRentUsd": "3000",
    "isCaSmallLandlord": "false",
    "requestedDepositUsd": "3000",
    "moveOutDate": "2026-06-01"
  },
  "caExcess": {
    "state": "CA",
    "monthlyRentUsd": "3000",
    "isCaSmallLandlord": "false",
    "requestedDepositUsd": "6000",
    "moveOutDate": "2026-06-01"
  },
  "caSmallLandlord": {
    "state": "CA",
    "monthlyRentUsd": "3000",
    "isCaSmallLandlord": "true",
    "requestedDepositUsd": "6000",
    "moveOutDate": "2026-06-01"
  },
  "nyStandard": {
    "state": "NY",
    "monthlyRentUsd": "2500",
    "isCaSmallLandlord": "false",
    "requestedDepositUsd": "2500",
    "moveOutDate": "2026-06-01"
  },
  "txStandard": {
    "state": "TX",
    "monthlyRentUsd": "2000",
    "isCaSmallLandlord": "false",
    "requestedDepositUsd": "4000",
    "moveOutDate": "2026-06-01"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeUsDepositLaw: evaluate,
    evaluateRuntimeWithDrafts
  });
});
