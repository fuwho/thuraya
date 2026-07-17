import { useState } from "react";
import { Check, Copy, Download, FileText, Loader2, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { sendChat } from "../../lib/api";
import PageHead from "../ui/PageHead";

const TYPES = [
  { id: "exec", prompt: "Draft a concise executive summary of a bank's current regulatory and compliance posture, covering key regulatory exposures, top compliance risks, and 3–5 recommended actions." },
  { id: "compliance", prompt: "Produce a compliance report covering AML/CFT, KYC and sanctions obligations for a bank, with current status, gaps and remediation steps." },
  { id: "risk", prompt: "Produce a compliance risk report with a risk register (area, score, status), internal-control observations and recommended mitigations." },
  { id: "comparison", prompt: "Produce a regulatory comparison report across the EU, US, UK and GCC for AML/KYC and data-protection obligations, highlighting gaps and conflicts." },
  { id: "market", prompt: "Summarise how current global economic and political developments are likely to affect financial regulation over the next 12 months, with strategic implications for a bank." },
];

export default function Reports({ setAnalyzing }) {
  const { t, lang } = useLang();
  const [sel, setSel] = useState(TYPES[0]);
  const [status, setStatus] = useState("idle");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [recent, setRecent] = useState([]);

  const generate = async () => {
    setStatus("loading");
    setError("");
    setText("");
    setAnalyzing?.(true);
    try {
      const { reply } = await sendChat({
        messages: [{ role: "user", content: `${sel.prompt} Format as a structured report with a title, clear headings and bullet points. Respond in ${lang === "ar" ? "Arabic" : "English"}.` }],
      });
      setText(reply);
      setStatus("ready");
      setRecent((r) => [{ id: sel.id, at: new Date().toLocaleTimeString(lang === "ar" ? "ar" : "en-US", { hour: "2-digit", minute: "2-digit" }) }, ...r].slice(0, 5));
    } catch (e) {
      setError(e?.message || "Generation failed");
      setStatus("idle");
    } finally {
      setAnalyzing?.(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thuraya-${sel.id}-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("reports.title")} subtitle={t("reports.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2">
          {TYPES.map((ty) => (
            <button
              key={ty.id}
              onClick={() => { setSel(ty); setStatus("idle"); setText(""); }}
              className={`panel panel-hover w-full text-start ${sel.id === ty.id ? "border-gold/40" : ""}`}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <FileText size={15} className="text-gold" />
                {t(`reports.types.${ty.id}.label`)}
              </div>
              <p className="mt-1 text-xs text-silver-600">{t(`reports.types.${ty.id}.desc`)}</p>
            </button>
          ))}
          {recent.length > 0 && (
            <div className="panel mt-2">
              <div className="text-xs font-semibold text-silver-400">{t("reports.recent")}</div>
              <ul className="mt-2 space-y-1.5">
                {recent.map((r, i) => (
                  <li key={i} className="flex items-center justify-between text-xs text-silver-500">
                    <span>{t(`reports.types.${r.id}.label`)}</span>
                    <span className="tabular-nums text-silver-600" dir="ltr">{r.at}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="panel flex min-h-[50vh] flex-col lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">{t(`reports.types.${sel.id}.label`)}</h3>
            <div className="flex items-center gap-2">
              {status === "ready" && (
                <>
                  <button onClick={copy} className="btn-ghost">{copied ? <Check size={13} className="text-gold" /> : <Copy size={13} />}{copied ? t("common.copied") : t("common.copy")}</button>
                  <button onClick={download} className="btn-ghost"><Download size={13} />{t("common.download")}</button>
                </>
              )}
              <button onClick={generate} disabled={status === "loading"} className="btn-gold">
                {status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {t("reports.generate")}
              </button>
            </div>
          </div>

          {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
          {status === "loading" && (
            <div className="mt-4 flex-1 space-y-2.5">
              {[...Array(6)].map((_, i) => (<div key={i} className="skeleton h-3.5" style={{ width: `${90 - i * 8}%` }} />))}
            </div>
          )}
          {status === "ready" && <p className="mt-4 whitespace-pre-wrap border-t border-silver/10 pt-4 text-sm leading-relaxed text-silver">{text}</p>}
          {status === "idle" && !error && <p className="mt-3 text-sm text-silver-600">{t("reports.idle")}</p>}
        </div>
      </div>
    </div>
  );
}
