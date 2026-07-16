// Stress-test scenarios: shock vectors (% move) applied to market benchmarks,
// and a mapping from portfolio asset class → benchmark so we can model the
// impact on the user's own holdings. Illustrative magnitudes — swap for a real
// risk model / market data later.

export const BENCHMARKS = ["gold", "oil", "equities", "bonds", "usd", "crypto", "realestate"];

export const SCENARIOS = {
  war: {
    shocks: { gold: 12, oil: 25, equities: -10, bonds: 3, usd: 4, crypto: -8, realestate: -5 },
  },
  inflation: {
    shocks: { gold: 8, oil: 10, equities: -6, bonds: -9, usd: -3, crypto: 2, realestate: 4 },
  },
  oil: {
    shocks: { oil: 40, gold: 6, equities: -7, bonds: -2, usd: 2, crypto: -4, realestate: -3 },
  },
  recession: {
    shocks: { equities: -22, oil: -18, gold: 5, bonds: 8, usd: 3, crypto: -30, realestate: -12 },
  },
  ratehike: {
    shocks: { bonds: -7, equities: -9, gold: -4, usd: 5, crypto: -15, realestate: -8, oil: -3 },
  },
  fxcrisis: {
    shocks: { usd: 8, equities: -14, bonds: -6, gold: 9, oil: 2, crypto: -10, realestate: -10 },
  },
};

export const SCENARIO_ORDER = ["war", "inflation", "oil", "recession", "ratehike", "fxcrisis"];

// Portfolio asset class → benchmark used to shock it. cash treated as flat.
export const CLASS_TO_BENCH = {
  equity: "equities",
  bond: "bonds",
  commodity: "gold",
  crypto: "crypto",
  reit: "realestate",
  cash: null,
};

// Scaled shock (%) for a benchmark at a given severity (severity: 1 = 100%).
export function shockFor(scenarioKey, bench, severity = 1) {
  const s = SCENARIOS[scenarioKey]?.shocks?.[bench] ?? 0;
  return s * severity;
}
