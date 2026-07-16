import { useState } from "react";
import { AlertTriangle, Clock, Sparkles, TrendingUp } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtChange, fmtPrice } from "../../hooks/useLiveQuotes";
import { fxSignals } from "../../data/mockData";
import { ACCENT_HEX } from "../shared/palette";
import AreaChart from "../shared/AreaChart";
import Badge from "../shared/Badge";
import SectionHeader from "../shared/SectionHeader";
import Sparkline from "../shared/Sparkline";

const SIGNAL_META = {
  buy: { color: "emerald", icon: TrendingUp, bar: "bg-emerald-400" },
  hold: { color: "amber", icon: Clock, bar: "bg-star-400" },
  risk: { color: "rose", icon: AlertTriangle, bar: "bg-rose-400" },
};

function riskBarColor(score) {
  if (score >= 70) return "bg-rose-400";
  if (score >= 40) return "bg-star-400";
  return "bg-emerald-400";
}

export default function FxSignals() {
  const { t, pick } = useLang();
  const [selectedId, setSelectedId] = useState(fxSignals[0].id);
  const sel = fxSignals.find((s) => s.id === selectedId);
  const selMeta = SIGNAL_META[sel.signal];

  return (
    <div className="space-y-6">
      <SectionHeader title={t("fx.title")} subtitle={t("fx.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Pair list */}
        <div className="space-y-3 lg:col-span-2">
          {fxSignals.map((s) => {
            const m = SIGNAL_META[s.signal];
            const active = s.id === selectedId;
            const up = s.change >= 0;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`panel w-full text-start transition-all ${
                  active ? "border-star-400/40 ring-1 ring-star-400/30" : "hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">{s.pair}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs tabular-nums" dir="ltr">
                      <span className="text-slate-600">{fmtPrice(s.price, s.decimals)}</span>
                      <span className={up ? "text-emerald-600" : "text-rose-600"}>
                        {fmtChange(s.change)}
                      </span>
                    </div>
                  </div>
                  <Sparkline data={s.chart.history} width={90} height={30} stroke={ACCENT_HEX[m.color]} />
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge color={m.color} icon={m.icon}>
                      {t(`fx.signals.${s.signal}`)}
                    </Badge>
                    <div className="flex items-center gap-1.5">
                      <div className="h-1 w-16 overflow-hidden rounded-full bg-slate-200">
                        <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${s.confidence}%` }} />
                      </div>
                      <span className="text-[10px] tabular-nums text-slate-500">{s.confidence}%</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail pane */}
        <div className="panel lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-lg font-bold text-slate-900">{sel.pair}</div>
              <div className="mt-0.5 flex items-center gap-2 tabular-nums" dir="ltr">
                <span className="text-2xl font-bold text-slate-900">{fmtPrice(sel.price, sel.decimals)}</span>
                <span className={`text-sm ${sel.change >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {fmtChange(sel.change)}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge color={selMeta.color} icon={selMeta.icon}>
                {t(`fx.signals.${sel.signal}`)}
              </Badge>
              <span className="text-xs text-slate-500">
                {t("common.confidence")}:{" "}
                <span className="tabular-nums text-slate-600">{sel.confidence}%</span>
              </span>
            </div>
          </div>

          <div className="mt-4 text-xs font-semibold text-slate-500">{t("fx.detail.forecastTitle")}</div>
          <div className="mt-1" dir="ltr">
            <AreaChart history={sel.chart.history} forecast={sel.chart.forecast} nowLabel={t("common.now")} />
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
              <Sparkles size={14} />
              {t("fx.detail.rationale")}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{pick(sel.rationale)}</p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Clock size={13} />
                {t("fx.detail.window")}
              </div>
              <div className="mt-2 text-sm font-semibold text-slate-900">{pick(sel.window)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-500">{t("fx.detail.riskMeter")}</div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${riskBarColor(sel.riskScore)}`}
                  style={{ width: `${sel.riskScore}%` }}
                />
              </div>
              <div className="mt-1.5 text-end text-xs tabular-nums text-slate-500">
                {sel.riskScore} / 100
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
