import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { GAPS, REGULATIONS, RISK_REGISTER } from "../../data/reg";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import Gauge from "../ui/Gauge";

const overall = Math.round(RISK_REGISTER.reduce((a, b) => a + b.score, 0) / RISK_REGISTER.length);
const level = overall >= 67 ? "high" : overall >= 40 ? "medium" : "low";
const TREND = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };

export default function RiskCenter() {
  const { t, pick } = useLang();
  const regTitle = (id) => {
    const r = REGULATIONS.find((x) => x.id === id);
    return r ? pick(r.title) : id;
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("risk.title")} subtitle={t("risk.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel flex flex-col items-center justify-center py-6 text-center">
          <div className="text-xs font-medium uppercase tracking-wide text-silver-400">{t("risk.overall")}</div>
          <div className="my-2"><Gauge value={overall} /></div>
          <Badge tone={level}>{t(`risk.level.${level}`)}</Badge>
        </div>

        <div className="panel lg:col-span-2">
          <h3 className="font-semibold">{t("risk.register")}</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr>
                  <th className="th">{t("risk.cols.area")}</th>
                  <th className="th">{t("risk.cols.owner")}</th>
                  <th className="th">{t("risk.cols.coverage")}</th>
                  <th className="th text-end">{t("risk.cols.score")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-silver/10">
                {RISK_REGISTER.map((r) => {
                  const TI = TREND[r.trend];
                  return (
                    <tr key={pick(r.area)}>
                      <td className="td">
                        <div className="flex items-center gap-2 text-white">
                          <TI size={14} className={r.trend === "up" ? "text-rose-400" : r.trend === "down" ? "text-emerald-400" : "text-silver-600"} />
                          {pick(r.area)}
                        </div>
                      </td>
                      <td className="td text-silver-400">{t(`owner.${r.owner}`)}</td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 rounded-full bg-silver/10">
                            <div className="h-full rounded-full bg-azure" style={{ width: `${r.coverage}%` }} />
                          </div>
                          <span className="text-xs tabular-nums text-silver-400">{r.coverage}%</span>
                        </div>
                      </td>
                      <td className="td text-end">
                        <span className={`text-sm font-bold tabular-nums ${r.score >= 67 ? "text-rose-300" : r.score >= 40 ? "text-gold" : "text-azure"}`}>{r.score}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3 className="font-semibold">{t("risk.gaps")}</h3>
        <div className="mt-4 space-y-3">
          {GAPS.map((g) => (
            <div key={g.id} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-medium text-white">{pick(g.title)}</div>
                <Badge tone={g.severity}>{t(`severity.${g.severity}`)}</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-silver-400">
                <span className="font-semibold text-silver">{t("risk.remediation")}:</span> {pick(g.remediation)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-silver-600">
                <span>{t("risk.linkedTo")}: {regTitle(g.reg)}</span>
                <span dir="ltr">· {t("common.due")}: {g.due}</span>
                <span>· {t(`owner.${g.owner}`)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
