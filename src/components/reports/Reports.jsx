import { useState } from "react";
import { Check, Copy, FileText, Loader2, Sparkles } from "lucide-react";
import { sendChat } from "../../lib/api";
import PageHead from "../ui/PageHead";

const TYPES = [
  { id: "exec", label: "Executive Summary", desc: "Board-level regulatory posture overview.", prompt: "Draft a concise executive summary of a bank's current regulatory and compliance posture, covering key regulatory exposures, top compliance risks, and 3–5 recommended actions." },
  { id: "compliance", label: "Compliance Report", desc: "AML/KYC and obligations status.", prompt: "Produce a compliance report covering AML/CFT, KYC and sanctions obligations for a bank, with current status, gaps and remediation steps." },
  { id: "risk", label: "Risk Report", desc: "Risk scoring and internal controls.", prompt: "Produce a compliance risk report with a risk register (area, score, status), internal-control observations and recommended mitigations." },
  { id: "comparison", label: "Regulatory Comparison", desc: "Cross-jurisdiction gap analysis.", prompt: "Produce a regulatory comparison report across the EU, US, UK and GCC for AML/KYC and data-protection obligations, highlighting gaps and conflicts." },
  { id: "market", label: "Market Intelligence", desc: "Global events → regulatory impact.", prompt: "Summarise how current global economic and political developments are likely to affect financial regulation over the next 12 months, with strategic implications for a bank." },
];

export default function Reports({ setAnalyzing }) {
  const [sel, setSel] = useState(TYPES[0]);
  const [status, setStatus] = useState("idle"); // idle | loading | ready
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setStatus("loading");
    setError("");
    setText("");
    setAnalyzing?.(true);
    try {
      const { reply } = await sendChat({
        messages: [{ role: "user", content: `${sel.prompt} Format as a structured report with a title, clear headings and bullet points.` }],
      });
      setText(reply);
      setStatus("ready");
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

  return (
    <div className="space-y-6">
      <PageHead title="Reports" subtitle="Generate executive compliance, risk and regulatory reports." />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2">
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => { setSel(t); setStatus("idle"); setText(""); }}
              className={`panel panel-hover w-full text-start ${sel.id === t.id ? "border-gold/40" : ""}`}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <FileText size={15} className="text-gold" />
                {t.label}
              </div>
              <p className="mt-1 text-xs text-silver-600">{t.desc}</p>
            </button>
          ))}
        </div>

        <div className="panel flex min-h-[50vh] flex-col lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{sel.label}</h3>
            {status === "ready" ? (
              <button onClick={copy} className="btn-ghost">
                {copied ? <Check size={13} className="text-gold" /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            ) : (
              <button onClick={generate} disabled={status === "loading"} className="btn-gold">
                {status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Generate
              </button>
            )}
          </div>

          {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}

          {status === "loading" && (
            <div className="flex flex-1 items-center justify-center text-silver-500">
              <Loader2 className="animate-spin" size={26} />
            </div>
          )}
          {status === "ready" && (
            <p className="mt-4 whitespace-pre-wrap border-t border-silver/10 pt-4 text-sm leading-relaxed text-silver">{text}</p>
          )}
          {status === "idle" && !error && (
            <p className="mt-3 text-sm text-silver-600">
              Select a report type and generate an AI-drafted, executive-ready document.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
