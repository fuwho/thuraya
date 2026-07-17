import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { getCurrentStudy } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";

const STATUS_TONE = { draft: "neutral", in_progress: "azure", review: "gold", complete: "emerald" };

export default function AuditTrail() {
  const { t } = useLang();
  const { setTab } = useUI();
  const study = getCurrentStudy();

  if (!study) {
    return (
      <div className="space-y-6">
        <PageHead title={t("audit.title")} subtitle={t("audit.subtitle")} />
        <div className="panel text-center text-sm text-silver-400">
          {t("audit.noStudy")}
          <div className="mt-3"><button onClick={() => setTab("study")} className="btn-gold mx-auto">{t("dashboard.newStudy")}</button></div>
        </div>
      </div>
    );
  }

  const meta = [
    ["created", study.createdBy],
    ["date", study.createdAt],
    ["status", <Badge key="s" tone={STATUS_TONE[study.status]}>{t(`studyStatus.${study.status}`)}</Badge>],
    ["method", study.methodologyVersion],
  ];

  return (
    <div className="space-y-6">
      <PageHead title={t("audit.title")} subtitle={study.title} />

      <div className="panel">
        <h3 className="font-semibold">{t("audit.meta")}</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map(([k, val]) => (
            <div key={k}>
              <div className="text-[11px] uppercase tracking-wide text-silver-600">
                {k === "created" ? "Created by" : k === "date" ? t("audit.cols.time") : k === "status" ? t("common.status") : t("audit.methodology")}
              </div>
              <div className="mt-1 text-sm text-white">{val}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr>
                <th className="th w-40">{t("audit.cols.time")}</th>
                <th className="th w-32">{t("audit.cols.actor")}</th>
                <th className="th">{t("audit.cols.action")}</th>
                <th className="th">{t("audit.cols.detail")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/10">
              {[...study.audit].reverse().map((a, i) => (
                <tr key={i}>
                  <td className="td text-xs tabular-nums text-silver-500" dir="ltr">{a.at}</td>
                  <td className="td text-silver-300">{a.actor}</td>
                  <td className="td font-medium text-white">{a.action}</td>
                  <td className="td text-silver-400">{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
