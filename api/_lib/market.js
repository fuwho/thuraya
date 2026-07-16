// Live FX rates for the app's base-currency conversions.
// Tries Finnhub (using the user's key) first, then a free no-key source, then
// leaves the frontend on its static table. Returns USD_PER = USD value of 1 unit.
const CCYS = ["EUR", "GBP", "JPY", "AED", "SAR", "CNY", "KWD"];

async function fromFinnhub(key) {
  const res = await fetch(`https://finnhub.io/api/v1/forex/rates?base=USD&token=${encodeURIComponent(key)}`);
  if (!res.ok) return null;
  const data = await res.json();
  const quote = data?.quote;
  if (!quote || typeof quote !== "object") return null;
  const usdPer = {};
  for (const c of CCYS) if (quote[c] > 0) usdPer[c] = 1 / quote[c];
  return Object.keys(usdPer).length ? usdPer : null;
}

async function fromFreeSource() {
  // open.er-api.com — free, no key. rates[X] = units of X per 1 USD.
  const res = await fetch("https://open.er-api.com/v6/latest/USD");
  if (!res.ok) return null;
  const data = await res.json();
  const rates = data?.rates;
  if (!rates || typeof rates !== "object") return null;
  const usdPer = {};
  for (const c of CCYS) if (rates[c] > 0) usdPer[c] = 1 / rates[c];
  return Object.keys(usdPer).length ? usdPer : null;
}

// Returns { usdPer: {CCY: usdValue}, source }. USD is always 1 (implicit).
export async function getMarket(finnhubKey) {
  if (finnhubKey) {
    try {
      const usdPer = await fromFinnhub(finnhubKey);
      if (usdPer) return { usdPer, source: "finnhub" };
    } catch {
      /* fall through */
    }
  }
  try {
    const usdPer = await fromFreeSource();
    if (usdPer) return { usdPer, source: "live" };
  } catch {
    /* fall through */
  }
  return { usdPer: {}, source: "static" };
}
