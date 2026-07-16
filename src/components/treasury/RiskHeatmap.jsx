import { useLang } from "../../i18n/LanguageContext";
import { fxVol, liquidity } from "../../lib/fx";

// Continuous green→amber→red tint for a 0–100 risk score (light-theme friendly).
function heat(score) {
  const t = Math.max(0, Math.min(100, score)) / 100;
  const hue = 145 - 133 * t; // 145 (green) → 12 (red)
  return {
    backgroundColor: `hsl(${hue} 72% 93%)`,
    color: `hsl(${hue} 55% 30%)`,
    borderColor: `hsl(${hue} 60% 85%)`,
  };
}

// Rows = currencies (weighted by base-currency exposure), columns = risk factors.
export default function RiskHeatmap({ exposures }) {
  const { t } = useLang();
  const total = exposures.reduce((s, e) => s + e.base, 0) || 1;

  const rows = exposures
    .map((e) => {
      const share = e.base / total;
      const concentration = Math.min(100, share * 150); // 67% share → 100
      const volatility = Math.min(100, fxVol(e.currency) * 10); // 10% vol → 100
      const liquidityRisk = 100 - liquidity(e.currency);
      const overall = 0.4 * concentration + 0.35 * volatility + 0.25 * liquidityRisk;
      return { currency: e.currency, share, concentration, volatility, liquidityRisk, overall };
    })
    .sort((a, b) => b.overall - a.overall);

  const cols = [
    { key: "concentration", label: t("treasury.risk.concentration") },
    { key: "volatility", label: t("treasury.risk.volatility") },
    { key: "liquidityRisk", label: t("treasury.risk.liquidity") },
    { key: "overall", label: t("treasury.risk.overall") },
  ];

  return (
    <div className="panel">
      <h3 className="font-semibold text-slate-900">{t("treasury.risk.title")}</h3>
      <p className="mt-0.5 text-xs text-slate-500">{t("treasury.risk.subtitle")}</p>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-slate-400">{t("treasury.risk.empty")}</p>
      ) : (
        <div className="mt-4 overflow-x-auto" dir="ltr">
          <div className="min-w-[360px]">
            <div className="grid grid-cols-[auto_repeat(4,1fr)] gap-1.5 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              <span />
              {cols.map((c) => (
                <span key={c.key} className="px-1">{c.label}</span>
              ))}
            </div>
            <div className="mt-1.5 space-y-1.5">
              {rows.map((r) => (
                <div key={r.currency} className="grid grid-cols-[auto_repeat(4,1fr)] items-center gap-1.5">
                  <span className="w-14 text-start text-xs font-semibold tabular-nums text-slate-700">
                    {r.currency}
                    <span className="ms-1 text-[10px] font-normal text-slate-400">{Math.round(r.share * 100)}%</span>
                  </span>
                  {cols.map((c) => (
                    <span
                      key={c.key}
                      style={heat(r[c.key])}
                      className="rounded-md border py-2 text-center text-xs font-bold tabular-nums"
                    >
                      {Math.round(r[c.key])}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded" style={heat(15)} />
          {t("treasury.risk.low")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded" style={heat(55)} />
          {t("treasury.risk.medium")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded" style={heat(90)} />
          {t("treasury.risk.high")}
        </span>
      </div>
    </div>
  );
}
