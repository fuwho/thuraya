import { useMemo, useState } from "react";
import { Activity, Landmark, ShieldAlert, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtChange, fmtPrice, useLiveQuotes } from "../../hooks/useLiveQuotes";
import { compositeTrend, fxSignals, makeSeries, quoteSparks } from "../../data/mockData";
import { ACCENT_HEX } from "../shared/palette";
import AreaChart from "../shared/AreaChart";
import Badge from "../shared/Badge";
import SectionHeader from "../shared/SectionHeader";
import Sparkline from "../shared/Sparkline";

const KPIS = [
  { key: "sentiment", icon: Activity, value: "72", suffix: " /100", color: "emerald", spark: makeSeries(60, 0.006, 0.06, 14, 3) },
  { key: "risk", icon: ShieldAlert, valueFromT: true, color: "amber", spark: makeSeries(50, -0.002, 0.08, 14, 5) },
  { key: "signals", icon: Zap, value: "12", color: "sky", spark: makeSeries(8, 0.01, 0.1, 14, 7) },
  { key: "regWatch", icon: Landmark, value: "7", color: "rose", spark: makeSeries(4, 0.01, 0.12, 14, 9) },
];

const ICON_CLASSES = {
  emerald: "text-emerald-600",
  amber: "text-amber-600",
  sky: "text-sky-600",
  rose: "text-rose-600",
};

const SIGNAL_COLORS = { buy: "emerald", hold: "amber", risk: "rose" };
const TIMEFRAMES = ["1D", "1W", "1M", "1Y"];

function Gauge({ value }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 130 130" className="h-32 w-32">
      <defs>
        <linearGradient id="thurayaGauge" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#f6c453" />
        </linearGradient>
      </defs>
      <circle cx="65" cy="65" r={R} fill="none" stroke="#e2e8f0" strokeWidth="10" />
      <circle
        cx="65"
        cy="65"
        r={R}
        fill="none"
        stroke="url(#thurayaGauge)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(C * value) / 100} ${C}`}
        transform="rotate(-90 65 65)"
      />
      <text x="65" y="63" textAnchor="middle" fill="#0f172a" fontSize="28" fontWeight="700">
        {value}
      </text>
      <text x="65" y="82" textAnchor="middle" fill="#64748b" fontSize="11">
        / 100
      </text>
    </svg>
  );
}

export default function Overview() {
  const { t } = useLang();
  const [tf, setTf] = useState("1D");
  const quotes = useLiveQuotes(2500);
  const trend = compositeTrend[tf];
  const topCalls = useMemo(
    () => [...fxSignals].sort((a, b) => b.confidence - a.confidence).slice(0, 3),
    []
  );

  return (
    <div className="space-y-6">
      <SectionHeader title={t("overview.title")} subtitle={t("overview.subtitle")} />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map(({ key, icon: Icon, value, suffix, valueFromT, color, spark }) => (
          <div key={key} className="panel">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {t(`overview.kpis.${key}.label`)}
              </span>
              <Icon size={16} className={ICON_CLASSES[color]} />
            </div>
            <div className="mt-2 flex items-end justify-between gap-2">
              <div>
                <div className="text-2xl font-bold tabular-nums text-slate-900">
                  {valueFromT ? t(`overview.kpis.${key}.value`) : value}
                  {suffix && <span className="text-sm font-medium text-slate-500">{suffix}</span>}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {t(`overview.kpis.${key}.delta`)}
                </div>
              </div>
              <Sparkline data={spark} width={84} height={30} stroke={ACCENT_HEX[color]} fill />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Predictive trend chart */}
        <div className="panel lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">{t("overview.chartTitle")}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{t("overview.chartSubtitle")}</p>
            </div>
            <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              {TIMEFRAMES.map((k) => (
                <button
                  key={k}
                  onClick={() => setTf(k)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    tf === k ? "bg-slate-200 text-amber-600" : "text-slate-500 hover:text-slate-600"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4" dir="ltr">
            <AreaChart history={trend.history} forecast={trend.forecast} nowLabel={t("common.now")} />
          </div>
          <div className="mt-3 flex items-center gap-5 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 rounded bg-emerald-400" />
              {t("common.history")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 border-t-2 border-dashed border-star-400" />
              {t("common.forecast")}
            </span>
          </div>
        </div>

        {/* AI Recommendation Status */}
        <div className="panel flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">{t("overview.aiStatus.title")}</h3>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
          </div>
          <div className="mt-4 flex flex-col items-center">
            <Gauge value={78} />
            <div className="mt-1 text-xs text-slate-500">{t("overview.aiStatus.score")}</div>
            <Badge color="emerald" className="mt-2">
              {t("overview.aiStatus.state")}
            </Badge>
          </div>
          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="text-xs font-semibold text-slate-500">{t("overview.aiStatus.top")}</div>
            <ul className="mt-2 space-y-2">
              {topCalls.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{s.pair}</span>
                  <span className="flex items-center gap-2">
                    <Badge color={SIGNAL_COLORS[s.signal]}>{t(`fx.signals.${s.signal}`)}</Badge>
                    <span className="text-xs tabular-nums text-slate-500">{s.confidence}%</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-auto pt-4 text-[11px] text-slate-500">{t("overview.aiStatus.engine")}</p>
        </div>
      </div>

      {/* Watchlist */}
      <div className="panel">
        <h3 className="font-semibold text-slate-900">{t("overview.watchlist")}</h3>
        <div className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2 xl:grid-cols-3">
          {quotes.slice(0, 9).map((q) => {
            const up = q.change >= 0;
            return (
              <div
                key={q.id}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-slate-50"
              >
                <span className="w-20 text-sm font-semibold text-slate-700">{q.symbol}</span>
                <Sparkline
                  data={quoteSparks[q.id]}
                  width={64}
                  height={22}
                  stroke={up ? ACCENT_HEX.emerald : ACCENT_HEX.rose}
                />
                <span className="text-sm tabular-nums text-slate-900">
                  {fmtPrice(q.price, q.decimals)}
                </span>
                <span
                  dir="ltr"
                  className={`flex w-20 items-center justify-end gap-1 text-xs tabular-nums ${
                    up ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                  {fmtChange(q.change)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
