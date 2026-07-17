import { CalendarClock, FileText, Globe, Scale, ShieldAlert } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { DEADLINES, GAPS, REGULATIONS, RISK_REGISTER } from "../../data/reg";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";

function Stat({ label, value, sub, icon: Icon }) {
  return (
    <div className="panel kpi">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-silver-400">{label}</span>
        <Icon size={16} className="text-gold" />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-white" dir="ltr">{value}</div>
      <div className="mt-1 text-[11px] text-silver-600">{sub}</div>
    </div>
  );
}

export default function Dashboard() {
  const { t, pick } = useLang();
  const { setTab } = useUI();
  const recent = REGULATIONS.slice(0, 4);
  const high = REGULATIONS.filter((r) => r.impact === "high").length;
  const snapshot = RISK_REGISTER.slice(0, 4);
  const deadlines = [...DEADLINES].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHead title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t("dashboard.kpi.tracked")} value={REGULATIONS.length} sub={t("dashboard.kpiSub.tracked")} icon={Scale} />
        <Stat label={t("dashboard.kpi.high")} value={high} sub={t("dashboard.kpiSub.high")} icon={ShieldAlert} />
        <Stat label={t("dashboard.kpi.gaps")} value={GAPS.length} sub={t("dashboard.kpiSub.gaps")} icon={FileText} />
        <Stat label={t("dashboard.kpi.jur")} value="6" sub={t("dashboard.kpiSub.jur")} icon={Globe} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{t("dashboard.recent")}</h3>
            <button onClick={() => setTab("regulations")} className="text-xs text-azure hover:underline">{t("common.viewAll")}</button>
          </div>
          <ul className="mt-3 divide-y divide-silver/10">
            {recent.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.impact === "high" ? "bg-rose-400" : r.impact === "medium" ? "bg-gold" : "bg-azure"}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-white">{pick(r.title)}</div>
                  <div className="mt-0.5 text-xs text-silver-600">{t(`jur.${r.jur}`)} · {r.authority} · {r.published}</div>
                </div>
                <Badge tone="neutral">{t(`category.${r.category}`)}</Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h3 className="font-semibold">{t("dashboard.snapshot")}</h3>
          <div className="mt-4 space-y-3">
            {snapshot.map((r) => (
              <div key={pick(r.area)}>
                <div className="flex justify-between text-xs">
                  <span className="text-silver-400">{pick(r.area)}</span>
                  <span className="tabular-nums text-white">{r.score}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-silver/10">
                  <div className={`h-full rounded-full ${r.score >= 67 ? "bg-rose-400" : r.score >= 40 ? "bg-gold" : "bg-azure"}`} style={{ width: `${r.score}%` }} />
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setTab("risk")} className="btn-ghost mt-5 w-full">{t("dashboard.openRisk")}</button>
        </div>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2">
          <CalendarClock size={16} className="text-gold" />
          <h3 className="font-semibold">{t("dashboard.deadlines")}</h3>
        </div>
        <ul className="mt-3 divide-y divide-silver/10">
          {deadlines.map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-3">
              <span className="w-24 shrink-0 text-xs tabular-nums text-silver-400" dir="ltr">{d.date}</span>
              <span className="min-w-0 flex-1 text-sm text-white">{pick(d.title)}</span>
              <Badge tone="neutral">{t(`jurShort.${d.jur}`)}</Badge>
              <Badge tone={d.status === "due" ? "high" : "gold"}>{t(`deadlineStatus.${d.status}`)}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
