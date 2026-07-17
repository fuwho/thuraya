import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Minus, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { getCurrentStudy } from "../../lib/studies";
import { aiErrorKey, sendChat } from "../../lib/api";
import PageHead from "../ui/PageHead";
import EvidenceBadge from "../ui/EvidenceBadge";
import Callout from "../ui/Callout";

const N = { light: 0, moderate: 1, strict: 2, phased: 1, full: 2, annual: 0, quarterly: 1, listed_fis: 1, all_firms: 2, large_first: 0 };

// Favorable-when-higher orientation, fixed evidence strength, and a comparable note.
const EFFECTS = [
  { key: "cost", up: false, strength: "strong", note: "EU CSRD showed high early compliance cost." },
  { key: "burden", up: false, strength: "moderate", note: "UK TCFD reporting raised operational burden for smaller firms." },
  { key: "effectiveness", up: true, strength: "moderate", note: "Comparable regimes improved comparability of disclosures." },
  { key: "stability", up: true, strength: "limited", note: "Rushed timelines reduced orderly adoption in early adopters." },
  { key: "investor", up: true, strength: "moderate", note: "Assured disclosure improved investor information." },
  { key: "competition", up: true, strength: "limited", note: "Broad heavy rules can disadvantage smaller issuers." },
  { key: "innovation", up: true, strength: "limited", note: "Very strict regimes can slow product innovation." },
  { key: "participation", up: true, strength: "moderate", note: "Heavy burden on all firms can reduce listings/participation." },
  { key: "enforcementCap", up: true, strength: "moderate", note: "Strict enforcement strains supervisory capacity." },
  { key: "risk", up: false, strength: "insufficient", note: "Systemic-risk reduction is not yet established by outcome evidence." },
];

export default function SimulationLab({ setAnalyzing }) {
  const { t } = useLang();
  const study = getCurrentStudy();
  const [v, setV] = useState(() => study?.simulation || { scope: "listed_fis", penaltyLevel: "moderate", enforcement: "phased", reportingFreq: "annual", implPeriod: 24 });
  const [ai, setAi] = useState({ status: "idle", text: "", err: "", sources: [] });
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: k === "implPeriod" ? Number(e.target.value) : e.target.value }));

  const results = useMemo(() => {
    const strict = (N[v.penaltyLevel] || 0) + (N[v.enforcement] || 0);
    const broad = N[v.scope] ?? 1;
    const fast = v.implPeriod < 18 ? 1 : 0;
    const freq = N[v.reportingFreq] || 0;
    const raw = {
      cost: strict + broad + fast + freq, burden: strict + broad + freq + fast, effectiveness: strict + freq,
      stability: 3 - fast - (strict > 3 ? 1 : 0), investor: strict + freq, competition: 3 - broad - (strict > 2 ? 1 : 0),
      innovation: 3 - strict, participation: 3 - broad - fast, enforcementCap: 3 - strict, risk: fast + (strict > 3 ? 1 : 0),
    };
    return EFFECTS.map((e) => {
      const val = Math.max(0, Math.min(6, raw[e.key]));
      const level = val >= 4 ? "high" : val >= 2 ? "medium" : "low";
      const dir = val >= 4 ? "up" : val <= 1 ? "down" : "flat";
      const favorable = e.up ? dir !== "up" ? dir === "down" ? false : null : true : dir === "up" ? false : dir === "down" ? true : null;
      return { ...e, val, level, dir, favorable };
    });
  }, [v]);

  const explain = async () => {
    setAi({ status: "loading", text: "", err: "", sources: [] });
    setAnalyzing?.(true);
    const desc = `Scope=${v.scope}, penalty=${v.penaltyLevel}, enforcement=${v.enforcement}, reporting=${v.reportingFreq}, implementation=${v.implPeriod} months.`;
    try {
      const { reply, sources } = await sendChat({ grounded: true, messages: [{ role: "user", content: `Regulation under study: "${study?.title || "proposed regulation"}" for ${study?.targetMarket || "the target market"}. Scenario variables: ${desc}. Provide an evidence-based scenario analysis (NOT a prediction) of likely effects on market stability, compliance cost, effectiveness, investor protection and participation. Cite comparable-market evidence, label each with an evidence-strength level, and state assumptions and data limitations.` }] });
      setAi({ status: "ready", text: reply, err: "", sources: sources || [] });
    } catch (e) {
      setAi({ status: "idle", text: "", err: t(`errors.${aiErrorKey(e?.message)}`), sources: [] });
    } finally {
      setAnalyzing?.(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("simulation.title")} subtitle={study?.title || t("simulation.subtitle")} />
      <Callout kind="scenario">{t("simulation.disclaimer")}</Callout>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel lg:col-span-1">
          <h3 className="font-semibold">{t("simulation.variables")}</h3>
          <div className="mt-4 space-y-4">
            <Select label={t("simulation.v.scope")} value={v.scope} onChange={set("scope")} opts={["listed_fis", "large_first", "all_firms"]} t={t} />
            <Select label={t("simulation.v.penaltyLevel")} value={v.penaltyLevel} onChange={set("penaltyLevel")} opts={["light", "moderate", "strict"]} t={t} />
            <Select label={t("simulation.v.enforcement")} value={v.enforcement} onChange={set("enforcement")} opts={["light", "phased", "full"]} t={t} />
            <Select label={t("simulation.v.reportingFreq")} value={v.reportingFreq} onChange={set("reportingFreq")} opts={["annual", "quarterly"]} t={t} />
            <div>
              <div className="flex justify-between text-xs"><span className="label mb-0">{t("simulation.v.implPeriod")}</span><span className="tabular-nums text-gold">{v.implPeriod}</span></div>
              <input type="range" min="6" max="48" step="3" value={v.implPeriod} onChange={set("implPeriod")} className="mt-2 w-full accent-gold" />
            </div>
            <button onClick={explain} disabled={ai.status === "loading"} className="btn-gold w-full">
              {ai.status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}{t("simulation.run")}
            </button>
          </div>
        </div>

        <div className="panel lg:col-span-2">
          <h3 className="font-semibold">{t("simulation.effects")}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {results.map((r) => {
              const Icon = r.dir === "up" ? ArrowUp : r.dir === "down" ? ArrowDown : Minus;
              const color = r.favorable === true ? "text-emerald-400" : r.favorable === false ? "text-rose-400" : "text-silver-500";
              return (
                <div key={r.key} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white">{t(`simulation.eff.${r.key}`)}</span>
                    <Icon size={15} className={color} />
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-silver/10"><div className={`h-full rounded-full ${r.favorable === false ? "bg-rose-400" : r.favorable === true ? "bg-emerald-400" : "bg-silver-600"}`} style={{ width: `${(r.val / 6) * 100}%` }} /></div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <EvidenceBadge level={r.strength} />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-silver-600">{r.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {ai.err && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{ai.err}</div>}
      {ai.text && (
        <div className="panel">
          <div className="flex items-center gap-2 text-xs font-semibold text-gold"><Sparkles size={13} /> {t("simulation.basis")}</div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-silver">{ai.text}</p>
          {ai.sources?.length > 0 && (
            <div className="mt-3 border-t border-silver/10 pt-3">
              <div className="mb-1.5 text-[11px] font-semibold text-silver-500">{t("assistant.sources")}</div>
              <ul className="space-y-1">{ai.sources.map((s, i) => (<li key={i}><a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-xs text-azure hover:underline"><ExternalLink size={11} className="mt-0.5 shrink-0" /><span className="line-clamp-1">{s.name}</span></a></li>))}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Select({ label, value, onChange, opts, t }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select className="field" value={value} onChange={onChange}>
        {opts.map((o) => (<option key={o} value={o}>{t(`simulation.opt.${o}`)}</option>))}
      </select>
    </div>
  );
}
