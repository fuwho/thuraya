import { useMemo, useState } from "react";
import { Bomb, Droplets, Flame, Landmark, Sparkles, TrendingDown, TrendingUp, Waves } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtMoney, toBase } from "../../lib/fx";
import { getProfile } from "../../lib/store";
import { getTreasury } from "../../lib/treasury";
import { CLASS_META, CLASS_ORDER, getHoldings } from "../../lib/portfolio";
import { BENCHMARKS, CLASS_TO_BENCH, SCENARIO_ORDER, shockFor } from "../../lib/scenarios";
import { memoryText } from "../../lib/memory";
import { sendChat } from "../../lib/api";
import SectionHeader from "../shared/SectionHeader";

const SCENARIO_ICON = {
  war: Bomb,
  inflation: Flame,
  oil: Droplets,
  recession: TrendingDown,
  ratehike: Landmark,
  fxcrisis: Waves,
};

function ShockBar({ pct, max }) {
  const ratio = max ? Math.min(1, Math.abs(pct) / max) : 0;
  const up = pct >= 0;
  return (
    <div className="relative h-2 w-full rounded-full bg-slate-100" dir="ltr">
      <div className="absolute left-1/2 top-0 h-full w-px bg-slate-300" />
      <div
        className={`absolute top-0 h-full ${up ? "rounded-r-full bg-emerald-500" : "rounded-l-full bg-rose-500"}`}
        style={up ? { left: "50%", width: `${ratio * 50}%` } : { right: "50%", width: `${ratio * 50}%` }}
      />
    </div>
  );
}

export default function StressTest() {
  const { t } = useLang();
  const base = (getProfile()?.baseCurrency || "USD").toUpperCase();
  const [scenario, setScenario] = useState("war");
  const [severity, setSeverity] = useState(1);
  const holdings = getHoldings();

  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [explainErr, setExplainErr] = useState("");

  const model = useMemo(() => {
    const benches = BENCHMARKS.map((b) => ({ key: b, pct: shockFor(scenario, b, severity) }));
    const maxAbs = Math.max(...benches.map((b) => Math.abs(b.pct)), 1);

    let current = 0;
    let delta = 0;
    const byClass = {};
    for (const h of holdings) {
      const value = toBase(h.qty * h.price, h.currency, base);
      current += value;
      const bench = CLASS_TO_BENCH[h.class];
      const shock = bench ? shockFor(scenario, bench, severity) : 0;
      const d = (value * shock) / 100;
      delta += d;
      byClass[h.class] = (byClass[h.class] || 0) + d;
    }
    const stressed = current + delta;
    const deltaPct = current ? (delta / current) * 100 : 0;

    const classDeltas = CLASS_ORDER.filter((c) => byClass[c] !== undefined)
      .map((c) => ({ key: c, delta: byClass[c], color: CLASS_META[c].color }))
      .sort((a, b) => a.delta - b.delta);
    const maxClassDelta = Math.max(...classDeltas.map((c) => Math.abs(c.delta)), 1);

    const cash = getTreasury().cash.reduce((s, a) => s + toBase(a.balance, a.currency, base), 0);
    const coverage = delta < 0 ? cash / Math.abs(delta) : Infinity;

    return { benches, maxAbs, current, stressed, delta, deltaPct, classDeltas, maxClassDelta, cash, coverage };
  }, [scenario, severity, holdings, base]);

  const explain = async () => {
    setExplaining(true);
    setExplanation("");
    setExplainErr("");
    const sc = t(`stress.scenarios.${scenario}.name`);
    const prompt =
      `Stress scenario: ${sc} at ${Math.round(severity * 100)}% severity. ` +
      `Modeled impact on my investment portfolio: ${fmtMoney(model.current, base)} → ${fmtMoney(model.stressed, base)} ` +
      `(${model.deltaPct.toFixed(1)}%). Explain the main drivers, which of my holdings are most exposed, ` +
      `and 2–3 concrete actions I should consider. Be concise.`;
    try {
      const { reply } = await sendChat({
        messages: [{ role: "user", content: prompt }],
        profile: getProfile(),
        memory: memoryText(),
      });
      setExplanation(reply);
    } catch (e) {
      setExplainErr(e?.message || "Failed");
    } finally {
      setExplaining(false);
    }
  };

  const loss = model.delta < 0;

  return (
    <div className="space-y-6">
      <SectionHeader title={t("stress.title")} subtitle={t("stress.subtitle")} />

      {/* Scenario selector */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SCENARIO_ORDER.map((key) => {
          const Icon = SCENARIO_ICON[key];
          const active = key === scenario;
          return (
            <button
              key={key}
              onClick={() => {
                setScenario(key);
                setExplanation("");
              }}
              className={`panel text-start transition-all ${
                active ? "border-star-400/50 ring-1 ring-star-400/30" : "hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg border ${active ? "border-star-400/30 bg-amber-50" : "border-slate-200 bg-slate-50"}`}>
                  <Icon size={17} className={active ? "text-amber-600" : "text-slate-500"} />
                </span>
                <span className="font-semibold text-slate-900">{t(`stress.scenarios.${key}.name`)}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{t(`stress.scenarios.${key}.desc`)}</p>
            </button>
          );
        })}
      </div>

      {/* Severity */}
      <div className="panel">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">{t("stress.severity")}</span>
          <span className="text-sm font-bold tabular-nums text-amber-600">{Math.round(severity * 100)}%</span>
        </div>
        <input
          type="range"
          min="25"
          max="150"
          step="5"
          value={severity * 100}
          onChange={(e) => setSeverity(Number(e.target.value) / 100)}
          className="mt-3 w-full accent-star-400"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span>{t("stress.mild")}</span>
          <span>{t("stress.base")}</span>
          <span>{t("stress.severe")}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Portfolio impact */}
        <div className="panel">
          <h3 className="font-semibold text-slate-900">{t("stress.portfolioImpact")}</h3>
          <div className="mt-4 flex items-end gap-3" dir="ltr">
            <div>
              <div className="text-xs text-slate-500">{t("stress.current")}</div>
              <div className="text-lg font-semibold tabular-nums text-slate-700">{fmtMoney(model.current, base)}</div>
            </div>
            <div className="pb-1 text-slate-300">→</div>
            <div>
              <div className="text-xs text-slate-500">{t("stress.stressed")}</div>
              <div className="text-2xl font-bold tabular-nums text-slate-900">{fmtMoney(model.stressed, base)}</div>
            </div>
            <div className={`ms-auto flex items-center gap-1 pb-1 text-sm font-bold tabular-nums ${loss ? "text-rose-600" : "text-emerald-600"}`} dir="ltr">
              {loss ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
              {loss ? "−" : "+"}{fmtMoney(Math.abs(model.delta), base)} ({model.deltaPct.toFixed(1)}%)
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-2 text-xs font-semibold text-slate-500">{t("stress.byClass")}</div>
            <div className="space-y-2">
              {model.classDeltas.map((c) => (
                <div key={c.key} className="flex items-center gap-3">
                  <span className="w-20 text-xs text-slate-600">{t(`portfolio.classes.${c.key}`)}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" dir="ltr">
                    <div className="h-full rounded-full" style={{ width: `${(Math.abs(c.delta) / model.maxClassDelta) * 100}%`, backgroundColor: c.color }} />
                  </div>
                  <span className={`w-24 text-end text-xs tabular-nums ${c.delta < 0 ? "text-rose-600" : "text-emerald-600"}`} dir="ltr">
                    {c.delta < 0 ? "−" : "+"}{fmtMoney(Math.abs(c.delta), base)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Liquidity check */}
          {loss && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <span className="font-semibold text-slate-700">{t("stress.liquidity")}:</span>{" "}
              <span className="text-slate-600">
                {t("stress.liquidityText")
                  .replace("{cash}", fmtMoney(model.cash, base))
                  .replace("{x}", model.coverage.toFixed(1))}
              </span>
            </div>
          )}
        </div>

        {/* Market impact */}
        <div className="panel">
          <h3 className="font-semibold text-slate-900">{t("stress.marketImpact")}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{t("stress.marketSub")}</p>
          <div className="mt-4 space-y-3">
            {model.benches.map((b) => (
              <div key={b.key} className="flex items-center gap-3">
                <span className="w-24 text-xs font-medium text-slate-600">{t(`stress.benchmarks.${b.key}`)}</span>
                <ShockBar pct={b.pct} max={model.maxAbs} />
                <span className={`w-14 text-end text-xs font-semibold tabular-nums ${b.pct >= 0 ? "text-emerald-600" : "text-rose-600"}`} dir="ltr">
                  {b.pct >= 0 ? "+" : ""}{b.pct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI explanation */}
      <div className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-amber-600" />
            <h3 className="font-semibold text-slate-900">{t("stress.aiTitle")}</h3>
          </div>
          <button
            onClick={explain}
            disabled={explaining}
            className="flex items-center gap-2 rounded-xl bg-star-400 px-4 py-2 text-sm font-bold text-night-950 transition-colors hover:bg-star-300 disabled:opacity-50"
          >
            <Sparkles size={14} />
            {explaining ? t("stress.analyzing") : t("stress.explain")}
          </button>
        </div>
        {explainErr && <p className="mt-3 text-sm text-rose-600">{explainErr}</p>}
        {explanation ? (
          <p className="mt-4 whitespace-pre-wrap border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">{explanation}</p>
        ) : (
          !explainErr && <p className="mt-3 text-sm text-slate-400">{t("stress.aiHint")}</p>
        )}
      </div>
    </div>
  );
}
