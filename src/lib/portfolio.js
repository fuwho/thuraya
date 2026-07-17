// Portfolio holdings + asset-class metadata. Syncs when signed in.
import { uid } from "./treasury";
import { scheduleSync } from "./sync";

export { uid };

// Per-asset-class color (donut/badges), illustrative annualized volatility (%),
// and expected return (%). Swap vol/ret for model-driven values later.
export const CLASS_META = {
  equity: { color: "#059669", vol: 16, ret: 8 },
  bond: { color: "#0284c7", vol: 5, ret: 4 },
  commodity: { color: "#d97706", vol: 18, ret: 6 },
  crypto: { color: "#e11d48", vol: 60, ret: 20 },
  reit: { color: "#7c3aed", vol: 14, ret: 7 },
  cash: { color: "#64748b", vol: 1, ret: 2 },
};
export const CLASS_ORDER = ["equity", "bond", "commodity", "crypto", "reit", "cash"];
export const classMeta = (c) => CLASS_META[c] || CLASS_META.cash;

const KEY = "thuraya.portfolio.v1";

function seed() {
  return [
    { id: uid(), name: "Emaar Properties", symbol: "EMAAR", class: "equity", qty: 500000, avgCost: 6.8, price: 8.15, currency: "AED" },
    { id: uid(), name: "Saudi Aramco", symbol: "2222.SR", class: "equity", qty: 300000, avgCost: 28.5, price: 31.2, currency: "SAR" },
    { id: uid(), name: "MSCI World ETF", symbol: "URTH", class: "equity", qty: 40000, avgCost: 118, price: 142.5, currency: "USD" },
    { id: uid(), name: "US Treasury 10Y", symbol: "UST10", class: "bond", qty: 20000, avgCost: 98.2, price: 99.4, currency: "USD" },
    { id: uid(), name: "EUR corporate bond fund", symbol: "CORP", class: "bond", qty: 30000, avgCost: 101, price: 100.3, currency: "EUR" },
    { id: uid(), name: "Gold (troy oz)", symbol: "XAU", class: "commodity", qty: 3000, avgCost: 1980, price: 2361, currency: "USD" },
    { id: uid(), name: "Bitcoin", symbol: "BTC", class: "crypto", qty: 40, avgCost: 61000, price: 96800, currency: "USD" },
    { id: uid(), name: "Dubai REIT", symbol: "DREIT", class: "reit", qty: 3000000, avgCost: 1.02, price: 1.15, currency: "AED" },
    { id: uid(), name: "USD money market", symbol: "MMF", class: "cash", qty: 2000000, avgCost: 1, price: 1, currency: "USD" },
  ];
}

export function getHoldings() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to seed */
  }
  const fresh = seed();
  saveHoldings(fresh);
  return fresh;
}

export function saveHoldings(holdings) {
  localStorage.setItem(KEY, JSON.stringify(holdings));
  scheduleSync();
}

export function resetHoldings() {
  const fresh = seed();
  saveHoldings(fresh);
  return fresh;
}
