// Knowledge Center items — reports, files, meetings, notes.
// localStorage; syncs to the user's server record when signed in.
import { uid } from "./treasury";
import { scheduleSync } from "./sync";

export { uid };

export const KNOWLEDGE_TYPES = ["report", "meeting", "file", "note"];

const KEY = "thuraya.knowledge.v1";

const dayISO = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

function seed() {
  return [
    { id: uid(), type: "report", title: "Basel III Capital Impact Memo", date: dayISO(-4), tags: ["regulation", "capital"], summary: "Final rules raise risk-weighted capital ~9% for large banks from H1 2027. Recommends repricing revolving facilities now and building a 40bps buffer." },
    { id: uid(), type: "meeting", title: "Q2 Treasury Review", date: dayISO(-9), tags: ["treasury", "liquidity"], summary: "Board approved raising the USD reserve to $25M and hedging 60% of EUR payables. Payroll and tax outflows confirmed for the quarter." },
    { id: uid(), type: "file", title: "FX Hedging Policy.pdf", date: dayISO(-21), tags: ["fx", "policy"], summary: "Policy caps single-currency exposure at 40% of liquid assets; forwards used for payables > €500k with > 30-day horizon." },
    { id: uid(), type: "note", title: "Board risk appetite", date: dayISO(-2), tags: ["risk"], summary: "Max tolerated 1-day portfolio drawdown 6%; crypto capped at 15% of the investment book; no unhedged EM currency positions." },
    { id: uid(), type: "report", title: "H1 Market Outlook", date: dayISO(-14), tags: ["markets", "macro"], summary: "Base case: gradual rate cuts, gold supported by geopolitical risk, oil range-bound. Tail risk: supply-driven oil spike lifting inflation." },
  ];
}

export function getKnowledge() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to seed */
  }
  const fresh = seed();
  saveKnowledge(fresh);
  return fresh;
}

export function saveKnowledge(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
  scheduleSync();
}

export function resetKnowledge() {
  const fresh = seed();
  saveKnowledge(fresh);
  return fresh;
}
