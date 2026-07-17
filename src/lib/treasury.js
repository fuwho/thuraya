// Treasury data — cash accounts, future payments, outstanding transfers.
// localStorage; syncs to the user's server record when signed in.
import { scheduleSync } from "./sync";

const KEY = "thuraya.treasury.v1";

export const uid = () =>
  (crypto?.randomUUID?.() || `id_${Date.now()}_${Math.random().toString(36).slice(2)}`);

const dayISO = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

function seed() {
  return {
    cash: [
      { id: uid(), name: "Operating account", currency: "AED", balance: 48200000 },
      { id: uid(), name: "USD reserve", currency: "USD", balance: 25000000 },
      { id: uid(), name: "FX buffer", currency: "EUR", balance: 6400000 },
      { id: uid(), name: "Trade finance", currency: "SAR", balance: 18000000 },
      { id: uid(), name: "UK operations", currency: "GBP", balance: 900000 },
    ],
    payments: [
      { id: uid(), label: "Monthly payroll", currency: "AED", amount: 3200000, dueDate: dayISO(5), category: "payroll" },
      { id: uid(), label: "Vendor settlement", currency: "EUR", amount: 850000, dueDate: dayISO(12), category: "supplier" },
      { id: uid(), label: "Bond coupon", currency: "USD", amount: 1500000, dueDate: dayISO(20), category: "debt" },
      { id: uid(), label: "Tax remittance", currency: "AED", amount: 2100000, dueDate: dayISO(38), category: "tax" },
      { id: uid(), label: "Dividend", currency: "USD", amount: 4000000, dueDate: dayISO(61), category: "capital" },
    ],
    transfers: [
      { id: uid(), label: "Client wire", currency: "USD", amount: 2300000, direction: "in", status: "in_transit", counterparty: "Meridian Corp" },
      { id: uid(), label: "Supplier payout", currency: "EUR", amount: 640000, direction: "out", status: "pending", counterparty: "Rhône Logistics" },
      { id: uid(), label: "Interbank settlement", currency: "AED", amount: 5000000, direction: "out", status: "clearing", counterparty: "ADCB" },
      { id: uid(), label: "FX swap leg", currency: "GBP", amount: 1200000, direction: "in", status: "in_transit", counterparty: "Barclays" },
    ],
  };
}

export function getTreasury() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to seed */
  }
  const fresh = seed();
  saveTreasury(fresh);
  return fresh;
}

export function saveTreasury(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  scheduleSync();
}

export function resetTreasury() {
  const fresh = seed();
  saveTreasury(fresh);
  return fresh;
}
