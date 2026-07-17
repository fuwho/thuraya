import { useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink, FileText, Loader2, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { aiErrorKey, sendChat } from "../../lib/api";
import { PRECEDENTS, getCurrentStudy } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import SourceCard from "../ui/SourceCard";

const TYPES = [
  { id: "ria", prompt: "Produce a full Regulatory Impact Assessment for the proposed regulation, with sections: objective, comparable-market evidence, local readiness, risks, scenario outcomes, and a decision-support recommendation." },
  { id: "benchmark", prompt: "Produce a Global Regulatory Benchmark report: how comparable jurisdictions implemented a similar regulation, their outcomes (benefits, problems, amendments), and lessons." },
  { id: "markets", prompt: "Produce a Comparable Markets report: which markets are most relevant to compare and why, ranked with rationale." },
  { id: "readiness", prompt: "Produce a Local Market Readiness report assessing legal framework, infrastructure, data availability, supervisory capacity and required changes." },
  { id: "risk", prompt: "Produce a Regulatory Risk report classifying legal, compliance, operational, market, consumer, systemic and enforcement risks, each with likelihood, impact, mitigation and evidence." },
  { id: "simulation", prompt: "Produce a Scenario Simulation report describing possible effects of the proposed regulation under stated assumptions, clearly framed as evidence-based scenario analysis, not a prediction." },
  { id: "exec", prompt: "Produce a concise Executive Summary for a board or committee: the proposal, key evidence, main risks, and the recommendation." },
];

export default function Reports({ setAnalyzing }) {
  const { t, lang } = useLang();
  const study = getCurrentStudy();
  const [sel, setSel] = useState("ria");
  const [status, setStatus] = useState("idle");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [recent, setRecent] = useState([]);
  const [sources, setSources] = useState([]);

  const appendixSources = useMemo(() => {
    if (!study) return [];
    const all = [
      ...(study.risks || []).flatMap((r) => r.sources || []),
      ...(study.compareMarkets || []).flatMap((m) => PRECEDENTS.find((p) => p.jur === m && p.category === "esg")?.sources || []),
    ];
    const seen = new Set();
    return all.filter((s) => (seen.has(s.name) ? false : seen.add(s.name)));
  }, [study]);

  const context = study
    ? `Regulation under study: "${study.title}". Target: ${study.targetMarket}, sector ${study.targetSector}. Objective: ${study.objective}. Problem: ${study.problem}. Comparable markets: ${(study.compareMarkets || []).join(", ")}.`
    : "";

  const meta = TYPES.find((x) => x.id === sel);

  const generate = async () => {
    setStatus("loading"); setError(""); setText(""); setSources([]); setAnalyzing?.(true);
    try {
      const { reply, sources: src } = await sendChat({ grounded: true, messages: [{ role: "user", content: `${context}\n\n${meta.prompt} Base every factual claim on cited evidence, label conclusions with an evidence-strength level, separate facts from assumptions, and note data limitations. Format with a title, headings and bullet points. Respond in ${lang === "ar" ? "Arabic" : "English"}.` }] });
      setText(reply); setSources(src || []); setStatus("ready");
      setRecent((r) => [{ id: sel, at: new Date().toLocaleTimeString(lang === "ar" ? "ar" : "en-US", { hour: "2-digit", minute: "2-digit" }) }, ...r].slice(0, 5));
    } catch (e) { setError(t(`errors.${aiErrorKey(e?.message)}`)); setStatus("idle"); } finally { setAnalyzing?.(false); }
  };

  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* */ } };
  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" }); const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `thuraya-${sel}-report.txt`; a.click(); URL.revokeObjectURL(url);
  };

  const isAppendix = sel === "appendix";

  return (
    <div className="space-y-6">
      <PageHead title={t("reports.title")} subtitle={t("reports.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2">
          {[...TYPES.map((x) => x.id), "appendix"].map((id) => (
            <button key={id} onClick={() => { setSel(id); setStatus("idle"); setText(""); }} className={`panel panel-hover w-full text-start ${sel === id ? "border-gold/40" : ""}`}>
              <div className="flex items-center gap-2 text-sm font-medium text-white"><FileText size={15} className="text-gold" />{t(`reports.types.${id}.label`)}</div>
              <p className="mt-1 text-xs text-silver-600">{t(`reports.types.${id}.desc`)}</p>
            </button>
          ))}
          {recent.length > 0 && (
            <div className="panel mt-2">
              <div className="text-xs font-semibold text-silver-400">{t("reports.recent")}</div>
              <ul className="mt-2 space-y-1.5">{recent.map((r, i) => (<li key={i} className="flex items-center justify-between text-xs text-silver-500"><span>{t(`reports.types.${r.id}.label`)}</span><span className="tabular-nums text-silver-600" dir="ltr">{r.at}</span></li>))}</ul>
            </div>
          )}
        </div>

        <div className="panel flex min-h-[50vh] flex-col lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">{t(`reports.types.${sel}.label`)}</h3>
            {!isAppendix && (
              <div className="flex items-center gap-2">
                {status === "ready" && (<>
                  <button onClick={copy} className="btn-ghost">{copied ? <Check size={13} className="text-gold" /> : <Copy size={13} />}{copied ? t("common.copied") : t("common.copy")}</button>
                  <button onClick={download} className="btn-ghost"><Download size={13} />{t("common.download")}</button>
                </>)}
                <button onClick={generate} disabled={status === "loading"} className="btn-gold">{status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}{t("reports.generate")}</button>
              </div>
            )}
          </div>

          {isAppendix ? (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {appendixSources.length > 0 ? appendixSources.map((s, i) => (<SourceCard key={i} s={s} />)) : <p className="text-sm text-silver-600">{t("study.noStudy")}</p>}
            </div>
          ) : (
            <>
              {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
              {status === "loading" && <div className="mt-4 flex-1 space-y-2.5">{[...Array(6)].map((_, i) => (<div key={i} className="skeleton h-3.5" style={{ width: `${90 - i * 8}%` }} />))}</div>}
              {status === "ready" && (
                <>
                  <p className="mt-4 whitespace-pre-wrap border-t border-silver/10 pt-4 text-sm leading-relaxed text-silver">{text}</p>
                  {sources.length > 0 && (
                    <div className="mt-4 border-t border-silver/10 pt-3">
                      <div className="mb-1.5 text-[11px] font-semibold text-silver-500">{t("assistant.sources")}</div>
                      <ul className="grid gap-1 sm:grid-cols-2">{sources.map((s, i) => (<li key={i}><a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-xs text-azure hover:underline"><ExternalLink size={11} className="mt-0.5 shrink-0" /><span className="line-clamp-1">{s.name}</span></a></li>))}</ul>
                    </div>
                  )}
                </>
              )}
              {status === "idle" && !error && <p className="mt-3 text-sm text-silver-600">{t("reports.idle")}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
