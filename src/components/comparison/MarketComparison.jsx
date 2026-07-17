import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { PRECEDENTS, getCurrentStudy } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import EvidenceBadge from "../ui/EvidenceBadge";
import Callout from "../ui/Callout";

const READINESS_TONE = { high: "high", medium: "medium", low: "low" };
const precFor = (jur) => PRECEDENTS.find((p) => p.jur === jur && p.category === "esg") || PRECEDENTS.find((p) => p.jur === jur);

export default function MarketComparison() {
  const { t } = useLang();
  const { setTab } = useUI();
  const study = getCurrentStudy();

  if (!study) return <Empty t={t} setTab={setTab} />;

  const markets = study.compareMarkets || [];
  const rec = study.recommendation;

  return (
    <div className="space-y-6">
      <PageHead title={t("comparison.title")} subtitle={study.title} />

      <Callout kind="limitation">{t("study.sample")}</Callout>

      {/* Comparable markets ranking */}
      {study.comparableMarkets?.length > 0 && (
        <div className="panel">
          <h3 className="font-semibold">{t("comparison.comparable")}</h3>
          <div className="mt-4 space-y-3">
            {study.comparableMarkets.map((m) => (
              <div key={m.code} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-4">
                <div className="flex items-center gap-3">
                  <span className="w-32 shrink-0 text-sm font-medium text-white">{t(`jur.${m.code}`)}</span>
                  <div className="h-2 flex-1 rounded-full bg-silver/10"><div className="h-full rounded-full bg-gold" style={{ width: `${m.relevance}%` }} /></div>
                  <span className="w-16 text-end text-xs tabular-nums text-silver-400">{t("comparison.relevance")} {m.relevance}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-silver-400"><span className="font-semibold text-silver">{t("comparison.why")}:</span> {m.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side-by-side */}
      <div className="panel">
        <h3 className="font-semibold">{t("comparison.side")}</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="th w-40"> </th>
                <th className="th text-gold">{t("comparison.proposed")}</th>
                {markets.map((m) => (<th key={m} className="th">{t(`jur.${m}`)}</th>))}
              </tr>
            </thead>
            <tbody className="divide-y divide-silver/10">
              <Row label={t("comparison.dims.objective")} proposed={study.objective} cells={markets.map((m) => precFor(m)?.objective)} />
              <Row label="Regulation" proposed={study.title} cells={markets.map((m) => precFor(m)?.name)} />
              <Row label="Authority" proposed={t(`jur.${study.targetMarket}`)} cells={markets.map((m) => precFor(m)?.authority)} />
              <Row label={t("comparison.dims.cost")} proposed="—" cells={markets.map((m) => precFor(m) && t(`impact.${precFor(m).complianceCost}`))} />
              <Row label={t("comparison.dims.outcome")} proposed="—" cells={markets.map((m) => precFor(m) && t(`libOutcome.${precFor(m).status}`))} />
            </tbody>
          </table>
        </div>
      </div>

      {/* Readiness */}
      {study.readiness?.dimensions?.length > 0 && (
        <div className="panel">
          <h3 className="font-semibold">{t("comparison.readiness")}</h3>
          <div className="mt-4 space-y-3">
            {study.readiness.dimensions.map((d) => (
              <div key={d.key} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-56 shrink-0 text-sm text-white">{t(`comparison.readinessDims.${d.key}`)}</span>
                  <div className="h-1.5 flex-1 rounded-full bg-silver/10"><div className={`h-full rounded-full ${d.score >= 60 ? "bg-emerald-400" : d.score >= 45 ? "bg-gold" : "bg-rose-400"}`} style={{ width: `${d.score}%` }} /></div>
                  <Badge tone={READINESS_TONE[d.status]}>{d.score}</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-silver-400">{d.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold text-rose-300">{t("comparison.conflicts")}</div>
              <ul className="mt-1.5 space-y-1">{study.readiness.conflicts.map((c, i) => (<li key={i} className="text-sm text-silver">• {c}</li>))}</ul>
            </div>
            <div>
              <div className="text-xs font-semibold text-gold">{t("comparison.changes")}</div>
              <ul className="mt-1.5 space-y-1">{study.readiness.requiredChanges.map((c, i) => (<li key={i} className="text-sm text-silver">• {c}</li>))}</ul>
            </div>
          </div>
        </div>
      )}

      {/* Recommendation */}
      {rec && (
        <div className="panel border-gold/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{t("recommendation.title")}</h3>
            <div className="flex items-center gap-2"><Badge tone="gold">{t(`outcome.${rec.outcome}`)}</Badge><EvidenceBadge level={rec.strength} /></div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <RecList title={t("recommendation.reasons")} items={rec.reasons} />
            <RecList title={t("recommendation.modifications")} items={rec.modifications} />
            <RecList title={t("recommendation.safeguards")} items={rec.safeguards} />
            <RecList title={t("recommendation.monitoring")} items={rec.monitoring} />
            <RecList title={t("recommendation.roadmap")} items={rec.roadmap} />
            <RecList title={t("recommendation.limitations")} items={rec.limitations} />
          </div>
          <div className="mt-4 flex flex-wrap gap-4 border-t border-silver/10 pt-3 text-xs text-silver-400">
            <span><span className="font-semibold text-silver">{t("recommendation.pilot")}:</span> {rec.pilotScope}</span>
            <span><span className="font-semibold text-silver">{t("recommendation.review")}:</span> {rec.reviewPeriod}</span>
          </div>
          <p className="mt-3 text-[11px] italic text-silver-600">{t("recommendation.note")}</p>
        </div>
      )}
    </div>
  );
}

function Row({ label, proposed, cells }) {
  return (
    <tr>
      <td className="td text-xs font-semibold text-silver-400">{label}</td>
      <td className="td text-silver">{proposed || "—"}</td>
      {cells.map((c, i) => (<td key={i} className="td text-silver-400">{c || "—"}</td>))}
    </tr>
  );
}

function RecList({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <div className="text-xs font-semibold text-silver-400">{title}</div>
      <ul className="mt-1.5 space-y-1">{items.map((it, i) => (<li key={i} className="flex gap-2 text-sm text-silver"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />{it}</li>))}</ul>
    </div>
  );
}

function Empty({ t, setTab }) {
  return (
    <div className="space-y-6">
      <PageHead title={t("comparison.title")} subtitle={t("comparison.subtitle")} />
      <div className="panel text-center text-sm text-silver-400">
        {t("study.noStudy")}
        <div className="mt-3"><button onClick={() => setTab("study")} className="btn-gold mx-auto">{t("dashboard.newStudy")}</button></div>
      </div>
    </div>
  );
}
