import { useMemo, useState } from "react";
import { Activity, Layers, PieChart, Plus, RotateCcw, TrendingDown, TrendingUp, X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtMoney, toBase } from "../../lib/fx";
import { getProfile } from "../../lib/store";
import { CLASS_META, CLASS_ORDER, classMeta, getHoldings, resetHoldings, saveHoldings, uid } from "../../lib/portfolio";
import { makeSeries } from "../../data/mockData";
import AreaChart from "../shared/AreaChart";
import RatesBadge from "../shared/RatesBadge";
import SectionHeader from "../shared/SectionHeader";
import AllocationDonut from "./AllocationDonut";

const INPUT =
  "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white";

function ClassBadge({ cls, label }) {
  const c = classMeta(cls).color;
  return (
    <span
      className="inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold"
      style={{ color: c, backgroundColor: `${c}14`, borderColor: `${c}33` }}
    >
      {label}
    </span>
  );
}

function KpiCard({ label, value, sub, icon: Icon, tone }) {
  const tones = { emerald: "text-emerald-600", rose: "text-rose-600", sky: "text-sky-600", amber: "text-amber-600" };
  return (
    <div className="panel">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <Icon size={16} className={tones[tone]} />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900" dir="ltr">{value}</div>
      <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
    </div>
  );
}

export default function Portfolio() {
  const { t } = useLang();
  const base = (getProfile()?.baseCurrency || "USD").toUpperCase();
  const [holdings, setHoldings] = useState(() => getHoldings());

  const commit = (next) => {
    setHoldings(next);
    saveHoldings(next);
  };

  const m = useMemo(() => {
    const rows = holdings.map((h) => {
      const valueBase = toBase(h.qty * h.price, h.currency, base);
      const costBase = toBase(h.qty * h.avgCost, h.currency, base);
      const pnl = valueBase - costBase;
      const pnlPct = costBase ? (pnl / costBase) * 100 : 0;
      return { ...h, valueBase, costBase, pnl, pnlPct };
    });
    const total = rows.reduce((s, r) => s + r.valueBase, 0);
    const totalCost = rows.reduce((s, r) => s + r.costBase, 0);
    const totalPnl = total - totalCost;
    const totalPnlPct = totalCost ? (totalPnl / totalCost) * 100 : 0;

    rows.forEach((r) => (r.weight = total ? r.valueBase / total : 0));

    const byClass = {};
    for (const r of rows) byClass[r.class] = (byClass[r.class] || 0) + r.valueBase;
    const classSegs = CLASS_ORDER.filter((c) => byClass[c]).map((c) => ({
      key: c,
      cls: c,
      value: byClass[c],
      weight: total ? byClass[c] / total : 0,
      color: CLASS_META[c].color,
    }));

    const byCcy = {};
    for (const r of rows) byCcy[r.currency] = (byCcy[r.currency] || 0) + r.valueBase;
    const ccySegs = Object.entries(byCcy)
      .map(([currency, v]) => ({ currency, value: v, weight: total ? v / total : 0 }))
      .sort((a, b) => b.value - a.value);

    // Concentration + diversification
    const hhi = rows.reduce((s, r) => s + r.weight * r.weight, 0);
    const effectiveN = hhi ? 1 / hhi : 0;
    const top = rows.reduce((mx, r) => (r.weight > mx ? r.weight : mx), 0);

    // Weighted class-level risk/return + risk contribution
    let wVol = 0;
    let wRet = 0;
    const riskContrib = classSegs.map((s) => {
      const contrib = s.weight * CLASS_META[s.cls].vol;
      wVol += contrib;
      wRet += s.weight * CLASS_META[s.cls].ret;
      return { ...s, contrib };
    });
    const contribTotal = riskContrib.reduce((s, r) => s + r.contrib, 0) || 1;
    riskContrib.forEach((r) => (r.share = r.contrib / contribTotal));
    riskContrib.sort((a, b) => b.contrib - a.contrib);

    return {
      rows: rows.sort((a, b) => b.valueBase - a.valueBase),
      total, totalPnl, totalPnlPct, classSegs, ccySegs, effectiveN, top, wVol, wRet, riskContrib,
    };
  }, [holdings, base]);

  const trend = useMemo(() => {
    const history = makeSeries(m.total * 0.8 || 100, 0.006, 0.03, 24, 7);
    const forecast = makeSeries(history[history.length - 1], 0.004, 0.02, 8, 11);
    return { history, forecast };
  }, [m.total]);

  const money = (v) => fmtMoney(v, base);
  const up = m.totalPnl >= 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader title={t("portfolio.title")} subtitle={t("portfolio.subtitle")} />
        <div className="flex items-center gap-2">
          <RatesBadge />
          <button onClick={() => commit(resetHoldings())} className="chip border-slate-200 bg-slate-100 text-slate-600 hover:text-amber-600">
            <RotateCcw size={13} />
            {t("portfolio.reset")}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={t("portfolio.kpis.value")} value={money(m.total)} sub={`${holdings.length} ${t("portfolio.holdings")}`} icon={Layers} tone="emerald" />
        <KpiCard
          label={t("portfolio.kpis.pnl")}
          value={`${up ? "+" : "−"}${money(Math.abs(m.totalPnl))}`}
          sub={`${up ? "+" : ""}${m.totalPnlPct.toFixed(1)}% ${t("portfolio.unrealized")}`}
          icon={up ? TrendingUp : TrendingDown}
          tone={up ? "emerald" : "rose"}
        />
        <KpiCard label={t("portfolio.kpis.return")} value={`${m.wRet.toFixed(1)}%`} sub={t("portfolio.expected")} icon={Activity} tone="sky" />
        <KpiCard label={t("portfolio.kpis.vol")} value={`${m.wVol.toFixed(1)}%`} sub={t("portfolio.annualized")} icon={PieChart} tone="amber" />
      </div>

      {/* Holdings + allocation */}
      <div className="grid gap-4 lg:grid-cols-3">
        <HoldingsPanel
          rows={m.rows}
          base={base}
          onAdd={(h) => commit([...holdings, h])}
          onRemove={(id) => commit(holdings.filter((x) => x.id !== id))}
        />
        <div className="panel">
          <h3 className="font-semibold text-slate-900">{t("portfolio.allocation")}</h3>
          <div className="mt-4 flex flex-col items-center gap-4">
            <AllocationDonut segments={m.classSegs} centerLabel={String(holdings.length)} centerSub={t("portfolio.holdings")} />
            <ul className="w-full space-y-1.5">
              {m.classSegs.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                  <span className="flex-1 text-slate-600">{t(`portfolio.classes.${s.cls}`)}</span>
                  <span className="tabular-nums text-slate-400">{Math.round(s.weight * 100)}%</span>
                  <span className="w-24 text-end tabular-nums text-slate-700" dir="ltr">{money(s.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Analytics + trend */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <h3 className="font-semibold text-slate-900">{t("portfolio.analytics.title")}</h3>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Metric label={t("portfolio.analytics.diversification")} value={m.effectiveN.toFixed(1)} sub={t("portfolio.analytics.effective")} />
            <Metric label={t("portfolio.analytics.top")} value={`${Math.round(m.top * 100)}%`} sub={t("portfolio.analytics.topSub")} />
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-2 text-xs font-semibold text-slate-500">{t("portfolio.analytics.riskContribution")}</div>
            <div className="space-y-2">
              {m.riskContrib.map((r) => (
                <div key={r.key} className="flex items-center gap-3">
                  <span className="w-20 text-xs text-slate-600">{t(`portfolio.classes.${r.cls}`)}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${r.share * 100}%`, backgroundColor: r.color }} />
                  </div>
                  <span className="w-10 text-end text-xs tabular-nums text-slate-500">{Math.round(r.share * 100)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Currency exposure */}
          {m.ccySegs.length > 1 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-2 text-xs font-semibold text-slate-500">{t("portfolio.analytics.currency")}</div>
              <div className="flex flex-wrap gap-1.5">
                {m.ccySegs.map((c) => (
                  <span key={c.currency} className="chip border-slate-200 bg-slate-100 text-slate-600">
                    {c.currency}
                    <span className="tabular-nums text-slate-400">{Math.round(c.weight * 100)}%</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="panel">
          <h3 className="font-semibold text-slate-900">{t("portfolio.trend")}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{t("portfolio.trendSub")}</p>
          <div className="mt-3" dir="ltr">
            <AreaChart history={trend.history} forecast={trend.forecast} nowLabel={t("common.now")} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">{value}</div>
      <div className="text-[11px] text-slate-400">{sub}</div>
    </div>
  );
}

function HoldingsPanel({ rows, base, onAdd, onRemove }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [cls, setCls] = useState("equity");
  const [currency, setCurrency] = useState(base);
  const [qty, setQty] = useState("");
  const [avgCost, setAvgCost] = useState("");
  const [price, setPrice] = useState("");

  const add = () => {
    const q = parseFloat(qty);
    const c = parseFloat(avgCost);
    const p = parseFloat(price);
    if (!name.trim() || !(q > 0) || !(p >= 0)) return;
    onAdd({
      id: uid(),
      name: name.trim(),
      symbol: name.trim().slice(0, 6).toUpperCase(),
      class: cls,
      qty: q,
      avgCost: c > 0 ? c : p,
      price: p,
      currency: currency.trim().toUpperCase(),
    });
    setName("");
    setQty("");
    setAvgCost("");
    setPrice("");
  };

  return (
    <div className="panel lg:col-span-2">
      <div className="flex items-center gap-2">
        <Layers size={16} className="text-emerald-600" />
        <h3 className="font-semibold text-slate-900">{t("portfolio.holdingsTitle")}</h3>
      </div>

      <div className="mt-3 overflow-x-auto" dir="ltr">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wide text-slate-400">
              <th className="pb-2 text-start font-semibold">{t("portfolio.col.asset")}</th>
              <th className="pb-2 text-end font-semibold">{t("portfolio.col.value")}</th>
              <th className="hidden pb-2 text-end font-semibold sm:table-cell">{t("portfolio.col.weight")}</th>
              <th className="pb-2 text-end font-semibold">{t("portfolio.col.pnl")}</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((h) => {
              const gain = h.pnl >= 0;
              return (
                <tr key={h.id}>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{h.name}</span>
                      <ClassBadge cls={h.class} label={t(`portfolio.classes.${h.class}`)} />
                    </div>
                    <div className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                      {h.symbol} · {h.qty.toLocaleString("en-US")} @ {fmtMoney(h.price, h.currency, 2)}
                    </div>
                  </td>
                  <td className="py-2.5 text-end tabular-nums text-slate-900">{fmtMoney(h.valueBase, base)}</td>
                  <td className="hidden py-2.5 text-end tabular-nums text-slate-500 sm:table-cell">{Math.round(h.weight * 100)}%</td>
                  <td className={`py-2.5 text-end tabular-nums ${gain ? "text-emerald-600" : "text-rose-600"}`}>
                    <div>{gain ? "+" : "−"}{fmtMoney(Math.abs(h.pnl), base)}</div>
                    <div className="text-[11px]">{gain ? "+" : ""}{h.pnlPct.toFixed(1)}%</div>
                  </td>
                  <td className="py-2.5 ps-1 text-end">
                    <button onClick={() => onRemove(h.id)} aria-label="remove" className="text-slate-400 transition-colors hover:text-rose-600">
                      <X size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="py-4 text-sm text-slate-400">{t("portfolio.empty")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add row */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <input className={`${INPUT} min-w-[8rem] flex-1`} placeholder={t("portfolio.add.name")} value={name} onChange={(e) => setName(e.target.value)} />
        <select className={INPUT} value={cls} onChange={(e) => setCls(e.target.value)}>
          {CLASS_ORDER.map((c) => (
            <option key={c} value={c}>{t(`portfolio.classes.${c}`)}</option>
          ))}
        </select>
        <input className={`${INPUT} w-14`} placeholder="CCY" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        <input className={`${INPUT} w-20`} type="number" placeholder={t("portfolio.add.qty")} value={qty} onChange={(e) => setQty(e.target.value)} />
        <input className={`${INPUT} w-24`} type="number" placeholder={t("portfolio.add.cost")} value={avgCost} onChange={(e) => setAvgCost(e.target.value)} />
        <input className={`${INPUT} w-24`} type="number" placeholder={t("portfolio.add.price")} value={price} onChange={(e) => setPrice(e.target.value)} />
        <button onClick={add} className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100">
          <Plus size={13} />
          {t("portfolio.add.button")}
        </button>
      </div>
    </div>
  );
}
