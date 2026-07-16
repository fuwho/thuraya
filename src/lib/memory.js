// Per-user memory: aggregates the user's profile, treasury, portfolio, and
// knowledge base into a compact snapshot that grounds the AI agent
// ("based on your previous / recent ..."). Sent to /api/chat as `memory`.
// Seam: this assembly moves server-side once data lives in Neon per user.
import { getProfile } from "./store";
import { getTreasury } from "./treasury";
import { getHoldings, CLASS_ORDER } from "./portfolio";
import { getKnowledge } from "./knowledge";
import { fmtMoney, toBase } from "./fx";

const daysUntil = (iso) => {
  const due = new Date(`${iso}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((due - now) / 86400000);
};

export function buildMemory() {
  const profile = getProfile();
  const base = (profile?.baseCurrency || "USD").toUpperCase();

  // Treasury
  const t = getTreasury();
  const totalCash = t.cash.reduce((s, a) => s + toBase(a.balance, a.currency, base), 0);
  const upcoming = t.payments
    .filter((p) => daysUntil(p.dueDate) <= 30)
    .reduce((s, p) => s + toBase(p.amount, p.currency, base), 0);
  const transfersCount = t.transfers.length;

  // Portfolio
  const h = getHoldings();
  const pv = h.reduce((s, x) => s + toBase(x.qty * x.price, x.currency, base), 0);
  const pc = h.reduce((s, x) => s + toBase(x.qty * x.avgCost, x.currency, base), 0);
  const pnlPct = pc ? ((pv - pc) / pc) * 100 : 0;
  const byClass = {};
  for (const x of h) byClass[x.class] = (byClass[x.class] || 0) + toBase(x.qty * x.price, x.currency, base);
  const alloc = CLASS_ORDER.filter((c) => byClass[c])
    .map((c) => `${c} ${Math.round((byClass[c] / (pv || 1)) * 100)}%`)
    .join(", ");
  const topHolding = [...h].sort(
    (a, b) => toBase(b.qty * b.price, b.currency, base) - toBase(a.qty * a.price, a.currency, base)
  )[0];

  // Knowledge
  const knowledge = getKnowledge();

  return { base, totalCash, upcoming, transfersCount, pv, pnlPct, alloc, topHolding, knowledge };
}

export function memoryText() {
  const m = buildMemory();
  const b = m.base;
  const lines = [];
  lines.push(
    `Cash ≈ ${fmtMoney(m.totalCash, b)}; ${fmtMoney(m.upcoming, b)} in payments due within 30 days; ${m.transfersCount} transfers in flight.`
  );
  lines.push(
    `Investment portfolio ≈ ${fmtMoney(m.pv, b)} (${m.pnlPct >= 0 ? "+" : ""}${m.pnlPct.toFixed(1)}% unrealized); allocation ${m.alloc || "n/a"}.`
  );
  if (m.topHolding) lines.push(`Largest position: ${m.topHolding.name}.`);
  if (m.knowledge?.length) {
    lines.push(`Recent knowledge base items: ${m.knowledge.slice(0, 5).map((k) => k.title).join("; ")}.`);
  }
  return lines.join(" ");
}
