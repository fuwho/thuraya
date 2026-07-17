import { AlertTriangle, ClipboardCheck, ClipboardList, Plus, ShieldAlert } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { getStudies, setCurrentId } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import EvidenceBadge from "../ui/EvidenceBadge";

const STATUS_TONE = { draft: "neutral", in_progress: "azure", review: "gold", complete: "emerald" };
const RANK = { low: 1, medium: 2, high: 3 };

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="panel kpi">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-silver-400">{label}</span>
        <Icon size={16} className="text-gold" />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-white" dir="ltr">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useLang();
  const { setTab } = useUI();
  const studies = getStudies();
  const current = studies[0];
  const risks = current?.risks || [];
  const topRisks = [...risks].sort((a, b) => (RANK[b.impact] * 2 + RANK[b.likelihood]) - (RANK[a.impact] * 2 + RANK[a.likelihood])).slice(0, 4);
  const evidenceGaps = risks.filter((r) => r.strength === "insufficient" || r.strength === "limited").length + (current?.recommendation?.limitations?.length || 0);
  const reviews = studies.filter((s) => s.status === "review").length;
  const highRisks = risks.filter((r) => r.impact === "high").length;

  const open = (id) => { setCurrentId(id); setTab("comparison"); };

  return (
    <div className="space-y-6">
      <PageHead title={t("dashboard.title")} subtitle={t("dashboard.subtitle")}>
        <button onClick={() => setTab("study")} className="btn-gold"><Plus size={15} />{t("dashboard.newStudy")}</button>
      </PageHead>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={ClipboardList} label={t("dashboard.kpi.active")} value={studies.length} />
        <Stat icon={ShieldAlert} label={t("dashboard.kpi.risks")} value={highRisks} />
        <Stat icon={AlertTriangle} label={t("dashboard.kpi.gaps")} value={evidenceGaps} />
        <Stat icon={ClipboardCheck} label={t("dashboard.kpi.reviews")} value={reviews} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel lg:col-span-2">
          <h3 className="font-semibold">{t("dashboard.active")}</h3>
          <ul className="mt-3 space-y-3">
            {studies.map((s) => (
              <li key={s.id} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white">{s.title}</div>
                    <div className="mt-0.5 text-xs text-silver-600">{t(`jur.${s.targetMarket}`)} · {t(`sector.${s.targetSector}`)} · {s.createdAt}</div>
                  </div>
                  <Badge tone={STATUS_TONE[s.status]}>{t(`studyStatus.${s.status}`)}</Badge>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 rounded-full bg-silver/10"><div className="h-full rounded-full bg-gold" style={{ width: `${s.progress}%` }} /></div>
                  <span className="text-xs tabular-nums text-silver-400">{s.progress}%</span>
                  <button onClick={() => open(s.id)} className="text-xs text-azure hover:underline">{t("dashboard.open")}</button>
                </div>
              </li>
            ))}
            {studies.length === 0 && <li className="text-sm text-silver-600">{t("dashboard.empty")}</li>}
          </ul>
        </div>

        <div className="panel">
          <h3 className="font-semibold">{t("dashboard.topRisks")}</h3>
          <ul className="mt-3 space-y-2.5">
            {topRisks.map((r) => (
              <li key={r.id} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{t(`riskCat.${r.category}`)}</span>
                  <EvidenceBadge level={r.strength} />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-silver-400">{r.description}</p>
              </li>
            ))}
          </ul>
          <button onClick={() => setTab("risk")} className="btn-ghost mt-4 w-full">{t("nav.risk")}</button>
        </div>
      </div>
    </div>
  );
}
