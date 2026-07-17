import { useLang } from "../../i18n/LanguageContext";
import { COMPARISON, REGULATIONS, SIGNALS } from "../../data/reg";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";

export default function MarketIntelligence() {
  const { t, pick } = useLang();

  const byCat = {};
  REGULATIONS.forEach((r) => (byCat[r.category] = (byCat[r.category] || 0) + 1));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const maxC = Math.max(...cats.map((c) => c[1]), 1);

  return (
    <div className="space-y-6">
      <PageHead title={t("intelligence.title")} subtitle={t("intelligence.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <h3 className="font-semibold">{t("intelligence.signals")}</h3>
          <ul className="mt-4 space-y-3">
            {SIGNALS.map((s, i) => (
              <li key={i} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-white">{pick(s.event)}</span>
                  <Badge tone={s.level === "high" ? "high" : "medium"}>{t(`impact.${s.level}`)} {t("intelligence.impactLabel")}</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-silver-400">{pick(s.impact)}</p>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-silver-600">
                  <span>{t(`jurShort.${s.region}`)}</span>
                  <span dir="ltr">· {s.date}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="panel">
            <h3 className="font-semibold">{t("intelligence.comparison")}</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] text-sm">
                <thead>
                  <tr>{["jur", "aml", "data", "capital", "crypto", "stance"].map((c) => (<th key={c} className="th">{t(`intelligence.cols.${c}`)}</th>))}</tr>
                </thead>
                <tbody className="divide-y divide-silver/10">
                  {COMPARISON.map((row) => (
                    <tr key={row.jur}>
                      <td className="td font-medium text-white">{t(`jur.${row.jur}`)}</td>
                      <td className="td text-silver-400">{pick(row.aml)}</td>
                      <td className="td text-silver-400">{pick(row.data)}</td>
                      <td className="td text-silver-400">{pick(row.capital)}</td>
                      <td className="td text-silver-400">{pick(row.crypto)}</td>
                      <td className="td text-azure">{pick(row.stance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <h3 className="font-semibold">{t("intelligence.trends")}</h3>
            <div className="mt-4 space-y-2.5">
              {cats.map(([c, n]) => (
                <div key={c} className="flex items-center gap-3">
                  <span className="w-40 truncate text-xs text-silver-400">{t(`category.${c}`)}</span>
                  <div className="h-2 flex-1 rounded-full bg-silver/10">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${(n / maxC) * 100}%` }} />
                  </div>
                  <span className="w-6 text-end text-xs tabular-nums text-white">{n}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
