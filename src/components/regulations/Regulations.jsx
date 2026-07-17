import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Loader2, Scale, Search, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { REGULATIONS } from "../../data/reg";
import { sendChat } from "../../lib/api";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import Segmented from "../ui/Segmented";

export default function Regulations({ setAnalyzing }) {
  const { t, pick, lang } = useLang();
  const { focusReg, setFocusReg } = useUI();
  const [mode, setMode] = useState("browse");
  const [q, setQ] = useState("");
  const [imp, setImp] = useState("all");
  const [open, setOpen] = useState(REGULATIONS[0]?.id);
  const [sel, setSel] = useState([]);
  const [cmp, setCmp] = useState({ status: "idle", text: "", err: "" });
  const [doc, setDoc] = useState("");
  const [ana, setAna] = useState({ status: "idle", text: "", err: "" });

  useEffect(() => {
    if (focusReg) {
      setMode("browse");
      setOpen(focusReg);
      setQ("");
      setImp("all");
      setFocusReg(null);
    }
  }, [focusReg, setFocusReg]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return REGULATIONS.filter((r) => imp === "all" || r.impact === imp).filter(
      (r) => !s || `${pick(r.title)} ${pick(r.summary)} ${r.authority} ${t(`jur.${r.jur}`)}`.toLowerCase().includes(s)
    );
  }, [q, imp, pick, t]);

  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const runCompare = async () => {
    if (sel.length < 2) return;
    setCmp({ status: "loading", text: "", err: "" });
    setAnalyzing?.(true);
    const items = REGULATIONS.filter((r) => sel.includes(r.id))
      .map((r) => `- ${pick(r.title)} (${r.authority}, ${t(`jur.${r.jur}`)}): ${pick(r.summary)}`)
      .join("\n");
    try {
      const { reply } = await sendChat({
        messages: [{ role: "user", content: `Compare these financial regulations in a structured way — scope, key obligations, jurisdictions, overlaps and conflicts. Respond in ${lang === "ar" ? "Arabic" : "English"}.\n\n${items}` }],
      });
      setCmp({ status: "ready", text: reply, err: "" });
    } catch (e) {
      setCmp({ status: "idle", text: "", err: e?.message || "Failed" });
    } finally {
      setAnalyzing?.(false);
    }
  };

  const runAnalyze = async () => {
    if (!doc.trim()) return;
    setAna({ status: "loading", text: "", err: "" });
    setAnalyzing?.(true);
    try {
      const { reply } = await sendChat({
        messages: [{ role: "user", content: `Analyse the following policy/regulation text for a bank: summarise it, extract key obligations, identify compliance risks and regulatory conflicts, and list recommended actions. Respond in ${lang === "ar" ? "Arabic" : "English"}.\n\n${doc.slice(0, 6000)}` }],
      });
      setAna({ status: "ready", text: reply, err: "" });
    } catch (e) {
      setAna({ status: "idle", text: "", err: e?.message || "Failed" });
    } finally {
      setAnalyzing?.(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("regulations.title")} subtitle={t("regulations.subtitle")}>
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { value: "browse", label: t("regulations.tabs.browse") },
            { value: "compare", label: t("regulations.tabs.compare") },
            { value: "analyze", label: t("regulations.tabs.analyze") },
          ]}
        />
      </PageHead>

      {mode === "browse" && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-silver/15 bg-midnight-950/50 px-3">
              <Search size={15} className="text-silver-600" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("regulations.searchPlaceholder")} className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-silver-600" />
            </div>
            {["all", "high", "medium", "low"].map((f) => (
              <button key={f} onClick={() => setImp(f)} className={`chip ${imp === f ? "border-gold/40 bg-gold/10 text-gold" : "border-silver/15 text-silver-400 hover:text-white"}`}>
                {f === "all" ? t("common.all") : t(`impact.${f}`)}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {list.map((r) => (
              <RegRow key={r.id} r={r} open={open === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)} t={t} pick={pick} />
            ))}
            {list.length === 0 && <div className="panel text-sm text-silver-600">{t("regulations.empty")}</div>}
          </div>
        </>
      )}

      {mode === "compare" && (
        <div className="space-y-4">
          <p className="text-sm text-silver-400">{t("regulations.comparePick")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {REGULATIONS.map((r) => {
              const on = sel.includes(r.id);
              return (
                <button key={r.id} onClick={() => toggle(r.id)} className={`panel panel-hover text-start ${on ? "border-gold/50" : ""}`}>
                  <div className="flex items-start gap-2.5">
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${on ? "border-gold bg-gold text-midnight-950" : "border-silver/30"}`}>{on ? "✓" : ""}</span>
                    <div>
                      <div className="text-sm font-medium text-white">{pick(r.title)}</div>
                      <div className="text-xs text-silver-600">{r.authority} · {t(`jur.${r.jur}`)}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={runCompare} disabled={sel.length < 2 || cmp.status === "loading"} className="btn-gold">
              {cmp.status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {t("regulations.compareBtn")}
            </button>
            <span className="text-xs text-silver-600">
              {sel.length} {t("regulations.selected")}{sel.length < 2 ? ` · ${t("regulations.compareNeed")}` : ""}
            </span>
          </div>
          {cmp.err && <p className="text-sm text-rose-300">{cmp.err}</p>}
          {cmp.text && <div className="panel"><p className="whitespace-pre-wrap text-sm leading-relaxed text-silver">{cmp.text}</p></div>}
        </div>
      )}

      {mode === "analyze" && (
        <div className="space-y-4">
          <div className="panel">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-gold" />
              <h3 className="font-semibold">{t("regulations.analyzeTitle")}</h3>
            </div>
            <p className="mt-1 text-xs text-silver-600">{t("regulations.analyzeHint")}</p>
            <textarea value={doc} onChange={(e) => setDoc(e.target.value)} rows={7} placeholder={t("regulations.analyzePlaceholder")} className="field mt-3 resize-y" />
            <div className="mt-3 flex justify-end">
              <button onClick={runAnalyze} disabled={!doc.trim() || ana.status === "loading"} className="btn-gold">
                {ana.status === "loading" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {t("regulations.analyzeBtn")}
              </button>
            </div>
          </div>
          {ana.err && <p className="text-sm text-rose-300">{ana.err}</p>}
          {ana.text && (
            <div className="panel">
              <div className="text-xs font-semibold text-gold">{t("regulations.result")}</div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-silver">{ana.text}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RegRow({ r, open, onToggle, t, pick }) {
  return (
    <div className="panel">
      <button onClick={onToggle} className="flex w-full items-center gap-4 text-start">
        <span className="hidden h-10 w-10 items-center justify-center rounded-lg border border-silver/12 bg-midnight-950/40 sm:flex">
          <Scale size={17} className="text-silver-400" />
        </span>
        <span className="flex-1">
          <span className="block font-medium text-white">{pick(r.title)}</span>
          <span className="mt-0.5 block text-xs text-silver-600">{t(`jur.${r.jur}`)} · {r.authority} · {t(`status.${r.status}`)} · {r.published}</span>
        </span>
        <Badge tone={r.impact}>{t(`impact.${r.impact}`)}</Badge>
        <ChevronDown size={16} className={`text-silver-600 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-4 animate-fade-up space-y-4 border-t border-silver/10 pt-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-gold"><Sparkles size={13} /> {t("regulations.aiSummary")}</div>
            <p className="mt-2 text-sm leading-relaxed text-silver">{pick(r.summary)}</p>
          </div>
          <div>
            <div className="text-xs font-semibold text-silver-400">{t("regulations.obligations")}</div>
            <ul className="mt-2 space-y-1.5">
              {pick(r.obligations).map((o, i) => (
                <li key={i} className="flex gap-2 text-sm text-silver"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />{o}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-silver-400">{t("regulations.sectors")}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.sectors.map((s) => (<span key={s} className="chip border-silver/15 text-silver-400">{t(`sector.${s}`)}</span>))}
              </div>
            </div>
            <div className="text-end">
              <div className="text-xs font-semibold text-silver-400">{t("regulations.impactScore")}</div>
              <div className="mt-1"><span className="text-lg font-bold tabular-nums text-white">{r.score}</span><span className="text-xs text-silver-600">/10</span></div>
              <div className="mt-0.5 text-[11px] text-silver-600">{t("common.effective")}: {r.effective}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
