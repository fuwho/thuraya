import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  Plus,
  RotateCcw,
  ShieldAlert,
  Send,
  Wallet,
  X,
} from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtMoney, fxVol, toBase } from "../../lib/fx";
import { getProfile } from "../../lib/store";
import { getTreasury, resetTreasury, saveTreasury, uid } from "../../lib/treasury";
import Badge from "../shared/Badge";
import RatesBadge from "../shared/RatesBadge";
import SectionHeader from "../shared/SectionHeader";
import RiskHeatmap from "./RiskHeatmap";

const INPUT =
  "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white";

const CATEGORIES = ["payroll", "supplier", "debt", "tax", "capital", "other"];
const STATUSES = ["pending", "in_transit", "clearing", "settled"];
const STATUS_COLOR = { pending: "amber", in_transit: "sky", clearing: "amber", settled: "emerald" };

function daysUntil(iso) {
  const due = new Date(`${iso}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((due - now) / 86400000);
}
const dateLabel = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" });

function KpiCard({ label, value, sub, icon: Icon, tone }) {
  const tones = {
    emerald: "text-emerald-600",
    rose: "text-rose-600",
    sky: "text-sky-600",
    amber: "text-amber-600",
  };
  return (
    <div className="panel">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <Icon size={16} className={tones[tone]} />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900" dir="ltr">
        {value}
      </div>
      <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
    </div>
  );
}

function CurrencyBadge({ ccy }) {
  return (
    <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">
      {ccy}
    </span>
  );
}

function IconButton({ onClick, children, label }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
    >
      {children}
    </button>
  );
}

export default function Treasury() {
  const { t } = useLang();
  const base = (getProfile()?.baseCurrency || "USD").toUpperCase();
  const [data, setData] = useState(() => getTreasury());

  const commit = (next) => {
    setData(next);
    saveTreasury(next);
  };

  const { cash, payments, transfers } = data;

  const derived = useMemo(() => {
    const totalCash = cash.reduce((s, a) => s + toBase(a.balance, a.currency, base), 0);

    const byCcy = {};
    for (const a of cash) {
      byCcy[a.currency] = (byCcy[a.currency] || 0) + toBase(a.balance, a.currency, base);
    }
    const exposures = Object.entries(byCcy)
      .map(([currency, baseVal]) => ({ currency, base: baseVal }))
      .sort((a, b) => b.base - a.base);

    const upcoming30 = payments
      .filter((p) => daysUntil(p.dueDate) <= 30)
      .reduce((s, p) => s + toBase(p.amount, p.currency, base), 0);
    const totalPayments = payments.reduce((s, p) => s + toBase(p.amount, p.currency, base), 0);

    const inTransit = transfers.reduce((s, tr) => s + toBase(tr.amount, tr.currency, base), 0);
    const netFlow = transfers.reduce(
      (s, tr) => s + toBase(tr.amount, tr.currency, base) * (tr.direction === "in" ? 1 : -1),
      0
    );

    const fxAtRisk = exposures.reduce(
      (s, e) => s + e.base * Math.min(1, fxVol(e.currency) / 10),
      0
    );

    return { totalCash, exposures, upcoming30, totalPayments, inTransit, netFlow, fxAtRisk };
  }, [cash, payments, transfers, base]);

  const money = (v) => fmtMoney(v, base);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader title={t("treasury.title")} subtitle={t("treasury.subtitle")} />
        <div className="flex items-center gap-2">
        <RatesBadge />
        <button
          onClick={() => commit(resetTreasury())}
          className="chip border-slate-200 bg-slate-100 text-slate-600 hover:text-amber-600"
        >
          <RotateCcw size={13} />
          {t("treasury.reset")}
        </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={t("treasury.kpis.cash")} value={money(derived.totalCash)} sub={`${cash.length} ${t("treasury.accounts")}`} icon={Wallet} tone="emerald" />
        <KpiCard label={t("treasury.kpis.upcoming")} value={money(derived.upcoming30)} sub={t("treasury.next30")} icon={CalendarClock} tone="rose" />
        <KpiCard label={t("treasury.kpis.transfers")} value={money(derived.inTransit)} sub={`${t("treasury.net")} ${money(derived.netFlow)}`} icon={Send} tone="sky" />
        <KpiCard label={t("treasury.kpis.fxRisk")} value={money(derived.fxAtRisk)} sub={t("treasury.fxRiskSub")} icon={ShieldAlert} tone="amber" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <CashPanel
          items={cash}
          base={base}
          exposures={derived.exposures}
          total={derived.totalCash}
          onAdd={(item) => commit({ ...data, cash: [...cash, item] })}
          onRemove={(id) => commit({ ...data, cash: cash.filter((x) => x.id !== id) })}
        />
        <RiskHeatmap exposures={derived.exposures} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PaymentsPanel
          items={payments}
          base={base}
          onAdd={(item) => commit({ ...data, payments: [...payments, item] })}
          onRemove={(id) => commit({ ...data, payments: payments.filter((x) => x.id !== id) })}
        />
        <TransfersPanel
          items={transfers}
          base={base}
          onAdd={(item) => commit({ ...data, transfers: [...transfers, item] })}
          onRemove={(id) => commit({ ...data, transfers: transfers.filter((x) => x.id !== id) })}
        />
      </div>
    </div>
  );
}

function CashPanel({ items, base, exposures, total, onAdd, onRemove }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState(base);
  const [balance, setBalance] = useState("");

  const add = () => {
    const amt = parseFloat(balance);
    if (!name.trim() || !currency.trim() || !(amt > 0)) return;
    onAdd({ id: uid(), name: name.trim(), currency: currency.trim().toUpperCase(), balance: amt });
    setName("");
    setBalance("");
  };

  const maxExp = Math.max(...exposures.map((e) => e.base), 1);

  return (
    <div className="panel lg:col-span-2">
      <div className="flex items-center gap-2">
        <Banknote size={16} className="text-emerald-600" />
        <h3 className="font-semibold text-slate-900">{t("treasury.cash.title")}</h3>
      </div>

      <ul className="mt-4 divide-y divide-slate-100">
        {items.map((a) => (
          <li key={a.id} className="flex items-center gap-3 py-2.5">
            <span className="flex-1 text-sm font-medium text-slate-700">{a.name}</span>
            <CurrencyBadge ccy={a.currency} />
            <span className="w-40 text-end text-sm tabular-nums text-slate-900" dir="ltr">
              {fmtMoney(a.balance, a.currency)}
            </span>
            <span className="hidden w-32 text-end text-xs tabular-nums text-slate-400 sm:block" dir="ltr">
              ≈ {fmtMoney(toBase(a.balance, a.currency, base), base)}
            </span>
            <IconButton onClick={() => onRemove(a.id)} label="remove">
              <X size={13} />
            </IconButton>
          </li>
        ))}
        {items.length === 0 && <li className="py-4 text-sm text-slate-400">{t("treasury.cash.empty")}</li>}
      </ul>

      {/* Add row */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <input className={`${INPUT} min-w-[8rem] flex-1`} placeholder={t("treasury.cash.namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />
        <input className={`${INPUT} w-16`} placeholder="CCY" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        <input className={`${INPUT} w-32`} type="number" placeholder={t("treasury.cash.amount")} value={balance} onChange={(e) => setBalance(e.target.value)} />
        <button onClick={add} className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100">
          <Plus size={13} />
          {t("treasury.add")}
        </button>
      </div>

      {/* Currency exposure bars */}
      {exposures.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{t("treasury.cash.mix")}</span>
            <span className="tabular-nums text-slate-900" dir="ltr">{fmtMoney(total, base)}</span>
          </div>
          <div className="space-y-2">
            {exposures.map((e) => (
              <div key={e.currency} className="flex items-center gap-3">
                <span className="w-12 text-xs font-semibold tabular-nums text-slate-600">{e.currency}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-star-400" style={{ width: `${(e.base / maxExp) * 100}%` }} />
                </div>
                <span className="w-28 text-end text-xs tabular-nums text-slate-500" dir="ltr">{fmtMoney(e.base, base)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsPanel({ items, base, onAdd, onRemove }) {
  const { t } = useLang();
  const [label, setLabel] = useState("");
  const [currency, setCurrency] = useState(base);
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("supplier");

  const add = () => {
    const amt = parseFloat(amount);
    if (!label.trim() || !(amt > 0) || !dueDate) return;
    onAdd({ id: uid(), label: label.trim(), currency: currency.trim().toUpperCase(), amount: amt, dueDate, category });
    setLabel("");
    setAmount("");
    setDueDate("");
  };

  const sorted = [...items].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="panel">
      <div className="flex items-center gap-2">
        <CalendarClock size={16} className="text-rose-600" />
        <h3 className="font-semibold text-slate-900">{t("treasury.payments.title")}</h3>
      </div>

      <ul className="mt-4 space-y-2.5">
        {sorted.map((p) => {
          const d = daysUntil(p.dueDate);
          const soon = d <= 7;
          return (
            <li key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-slate-800">{p.label}</span>
                  <Badge color="slate">{t(`treasury.categories.${p.category}`)}</Badge>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                  <span>{dateLabel(p.dueDate)}</span>
                  <span className={`rounded-full px-1.5 py-0.5 font-semibold ${soon ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"}`} dir="ltr">
                    {d < 0 ? t("treasury.overdue") : `${t("treasury.in")} ${d}${t("treasury.days")}`}
                  </span>
                </div>
              </div>
              <div className="text-end">
                <div className="text-sm font-semibold tabular-nums text-slate-900" dir="ltr">{fmtMoney(p.amount, p.currency)}</div>
                <div className="text-[10px] tabular-nums text-slate-400" dir="ltr">≈ {fmtMoney(toBase(p.amount, p.currency, base), base)}</div>
              </div>
              <IconButton onClick={() => onRemove(p.id)} label="remove">
                <X size={13} />
              </IconButton>
            </li>
          );
        })}
        {items.length === 0 && <li className="py-2 text-sm text-slate-400">{t("treasury.payments.empty")}</li>}
      </ul>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <input className={`${INPUT} min-w-[7rem] flex-1`} placeholder={t("treasury.payments.labelPlaceholder")} value={label} onChange={(e) => setLabel(e.target.value)} />
        <select className={INPUT} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{t(`treasury.categories.${c}`)}</option>
          ))}
        </select>
        <input className={`${INPUT} w-14`} placeholder="CCY" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        <input className={`${INPUT} w-28`} type="number" placeholder={t("treasury.cash.amount")} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input className={INPUT} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button onClick={add} className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100">
          <Plus size={13} />
          {t("treasury.add")}
        </button>
      </div>
    </div>
  );
}

function TransfersPanel({ items, base, onAdd, onRemove }) {
  const { t } = useLang();
  const [label, setLabel] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [currency, setCurrency] = useState(base);
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("out");
  const [status, setStatus] = useState("pending");

  const add = () => {
    const amt = parseFloat(amount);
    if (!label.trim() || !(amt > 0)) return;
    onAdd({ id: uid(), label: label.trim(), counterparty: counterparty.trim(), currency: currency.trim().toUpperCase(), amount: amt, direction, status });
    setLabel("");
    setCounterparty("");
    setAmount("");
  };

  return (
    <div className="panel">
      <div className="flex items-center gap-2">
        <Send size={16} className="text-sky-600" />
        <h3 className="font-semibold text-slate-900">{t("treasury.transfers.title")}</h3>
      </div>

      <ul className="mt-4 space-y-2.5">
        {items.map((tr) => {
          const inbound = tr.direction === "in";
          return (
            <li key={tr.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${inbound ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
                {inbound ? <ArrowDownLeft size={15} className="text-emerald-600" /> : <ArrowUpRight size={15} className="text-rose-600" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-800">{tr.label}</div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                  {tr.counterparty && <span className="truncate">{tr.counterparty}</span>}
                  <Badge color={STATUS_COLOR[tr.status] || "slate"}>{t(`treasury.statuses.${tr.status}`)}</Badge>
                </div>
              </div>
              <div className="text-end">
                <div className={`text-sm font-semibold tabular-nums ${inbound ? "text-emerald-600" : "text-slate-900"}`} dir="ltr">
                  {inbound ? "+" : "−"}{fmtMoney(tr.amount, tr.currency)}
                </div>
                <div className="text-[10px] tabular-nums text-slate-400" dir="ltr">≈ {fmtMoney(toBase(tr.amount, tr.currency, base), base)}</div>
              </div>
              <IconButton onClick={() => onRemove(tr.id)} label="remove">
                <X size={13} />
              </IconButton>
            </li>
          );
        })}
        {items.length === 0 && <li className="py-2 text-sm text-slate-400">{t("treasury.transfers.empty")}</li>}
      </ul>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <input className={`${INPUT} min-w-[7rem] flex-1`} placeholder={t("treasury.transfers.labelPlaceholder")} value={label} onChange={(e) => setLabel(e.target.value)} />
        <input className={`${INPUT} min-w-[6rem] flex-1`} placeholder={t("treasury.transfers.counterparty")} value={counterparty} onChange={(e) => setCounterparty(e.target.value)} />
        <select className={INPUT} value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="out">{t("treasury.outbound")}</option>
          <option value="in">{t("treasury.inbound")}</option>
        </select>
        <select className={INPUT} value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`treasury.statuses.${s}`)}</option>
          ))}
        </select>
        <input className={`${INPUT} w-14`} placeholder="CCY" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        <input className={`${INPUT} w-28`} type="number" placeholder={t("treasury.cash.amount")} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button onClick={add} className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100">
          <Plus size={13} />
          {t("treasury.add")}
        </button>
      </div>
    </div>
  );
}
