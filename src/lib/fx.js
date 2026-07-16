// FX rates, volatility, and liquidity.
// USD_PER = USD value of 1 unit. Starts on a static table and is overwritten
// in place by loadLiveRates() (from /api/market) at startup — so rate()/toBase()
// pick up live values with zero changes elsewhere.

// USD value of 1 unit of each currency (static fallback).
export const USD_PER = {
  USD: 1,
  AED: 0.2723, // pegged ~3.6725/USD
  SAR: 0.2666, // pegged 3.75/USD
  EUR: 1.08,
  GBP: 1.27,
  JPY: 0.00635,
  CNY: 0.138,
  KWD: 3.25,
};

let RATES_SOURCE = "static";
export const getRatesSource = () => RATES_SOURCE;

// Fetch live rates once and merge them over the static table (in place).
// Never throws — on any failure the static table stays in use.
export async function loadLiveRates() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch("/api/market", { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return;
    const data = await res.json();
    if (data?.usdPer && typeof data.usdPer === "object") {
      Object.assign(USD_PER, data.usdPer);
    }
    if (data?.source) RATES_SOURCE = data.source;
  } catch {
    /* keep static */
  }
}

// Illustrative annualized FX volatility (%). Pegged currencies ~0.
export const FX_VOL = {
  USD: 0,
  AED: 0.5,
  SAR: 0.5,
  EUR: 7,
  GBP: 8,
  JPY: 10,
  CNY: 5,
  KWD: 1,
};

// Liquidity score 0–100 (higher = deeper market = lower risk).
export const LIQUIDITY = {
  USD: 98,
  EUR: 95,
  GBP: 90,
  JPY: 88,
  CNY: 80,
  AED: 72,
  SAR: 68,
  KWD: 60,
};

export const fxVol = (ccy) => FX_VOL[ccy] ?? 6;
export const liquidity = (ccy) => LIQUIDITY[ccy] ?? 75;

export function rate(from, to) {
  const f = USD_PER[from] ?? 1;
  const t = USD_PER[to] ?? 1;
  return f / t;
}

export function toBase(amount, ccy, base) {
  return (Number(amount) || 0) * rate(ccy, base);
}

export function fmtMoney(value, ccy, digits = 0) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: ccy,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${ccy} ${Math.round(value).toLocaleString("en-US")}`;
  }
}

export function fmtNum(value, digits = 0) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value || 0);
}
