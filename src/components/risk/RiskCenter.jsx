import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { getCurrentStudy } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import EvidenceBadge from "../ui/EvidenceBadge";
import SourceCard from "../ui/SourceCard";

export default function RiskCenter() {
  const { t } = useLang();
  const { setTab } = useUI();
  const study = getCurrentStudy();
  const risks = study?.risks || [];

  if (!study) {
    return (
      <div className="space-y-6">
        <PageHead title={t("risk.title")} subtitle={t("risk.subtitle")} />
        <div className="panel text-center text-sm text-silver-400">
          {t("risk.noStudy")}
          <div className="mt-3"><button onClick={() => setTab("study")} className="btn-gold mx-auto">{t("dashboard.newStudy")}</button></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHead title={t("risk.title")} subtitle={study.title} />

      <div className="space-y-3">
        {risks.map((r) => (
          <div key={r.id} className="panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="neutral">{t(`riskCat.${r.category}`)}</Badge>
                <span className="text-xs text-silver-500">{t("risk.cols.likelihood")}: <span className="text-silver-300">{t(`likelihood.${r.likelihood}`)}</span></span>
                <span className="text-xs text-silver-500">{t("risk.cols.impact")}: <span className="text-silver-300">{t(`impact.${r.impact}`)}</span></span>
              </div>
              <EvidenceBadge level={r.strength} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white">{r.description}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-silver-400">{t("risk.mitigation")}</div>
                <p className="mt-1 text-sm text-silver">{r.mitigation}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-silver-400">{t("risk.stakeholders")}</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">{r.stakeholders.map((s, i) => (<span key={i} className="chip border-silver/15 text-silver-400">{s}</span>))}</div>
              </div>
            </div>
            {r.sources?.length > 0 && (
              <div className="mt-3">
                <div className="mb-2 text-xs font-semibold text-silver-400">{t("risk.evidence")}</div>
                <div className="grid gap-2 sm:grid-cols-2">{r.sources.map((s, i) => (<SourceCard key={i} s={s} />))}</div>
              </div>
            )}
          </div>
        ))}
        {risks.length === 0 && <div className="panel text-sm text-silver-600">{t("dashboard.empty")}</div>}
      </div>
    </div>
  );
}
