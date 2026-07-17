import { useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronDown, Search } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { PRECEDENTS } from "../../lib/studies";
import PageHead from "../ui/PageHead";
import Badge from "../ui/Badge";
import SourceCard from "../ui/SourceCard";

const OUTCOME_TONE = { in_force: "emerald", amended: "gold", suspended: "high", repealed: "high", replaced: "azure" };
const COST_TONE = { high: "high", medium: "medium", low: "low" };

export default function Library() {
  const { t } = useLang();
  const { focusReg, setFocusReg } = useUI();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (focusReg) { setOpen(focusReg); setFocusReg(null); }
  }, [focusReg, setFocusReg]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PRECEDENTS.filter((p) => !s || `${p.name} ${p.authority} ${p.objective} ${t(`jur.${p.jur}`)}`.toLowerCase().includes(s));
  }, [q, t]);

  return (
    <div className="space-y-6">
      <PageHead title={t("library.title")} subtitle={t("library.subtitle")} />

      <div className="flex items-center gap-2 rounded-lg border border-silver/15 bg-midnight-950/50 px-3">
        <Search size={15} className="text-silver-600" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("library.searchP")} className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-silver-600" />
      </div>

      <div className="space-y-3">
        {list.map((p) => {
          const isOpen = open === p.id;
          return (
            <div key={p.id} className="panel">
              <button onClick={() => setOpen(isOpen ? null : p.id)} className="flex w-full items-center gap-4 text-start">
                <span className="hidden h-10 w-10 items-center justify-center rounded-lg border border-silver/12 bg-midnight-950/40 sm:flex"><BookOpen size={17} className="text-silver-400" /></span>
                <span className="flex-1">
                  <span className="block font-medium text-white">{p.name}</span>
                  <span className="mt-0.5 block text-xs text-silver-600">{t(`jur.${p.jur}`)} · {p.authority} · {t(`category.${p.category}`)} · {p.implemented}</span>
                </span>
                <Badge tone={OUTCOME_TONE[p.status]}>{t(`libOutcome.${p.status}`)}</Badge>
                <ChevronDown size={16} className={`text-silver-600 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="mt-4 animate-fade-up space-y-4 border-t border-silver/10 pt-4">
                  <Field label={t("library.objective")}>{p.objective}</Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t("library.before")}>{p.before}</Field>
                    <Field label={t("library.after")}>{p.after}</Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold text-emerald-300">{t("library.benefits")}</div>
                      <ul className="mt-1.5 space-y-1">{p.benefits.map((b, i) => (<li key={i} className="text-sm text-silver">• {b}</li>))}</ul>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-rose-300">{t("library.negatives")}</div>
                      <ul className="mt-1.5 space-y-1">{p.negatives.map((b, i) => (<li key={i} className="text-sm text-silver">• {b}</li>))}</ul>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-silver-400">{t("library.cost")}:</span>
                    <Badge tone={COST_TONE[p.complianceCost]}>{t(`impact.${p.complianceCost}`)}</Badge>
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-semibold text-silver-400">{t("library.sources")}</div>
                    <div className="grid gap-2 sm:grid-cols-2">{p.sources.map((s, i) => (<SourceCard key={i} s={s} />))}</div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {list.length === 0 && <div className="panel text-sm text-silver-600">{t("library.empty")}</div>}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-xs font-semibold text-silver-400">{label}</div>
      <p className="mt-1 text-sm leading-relaxed text-silver">{children}</p>
    </div>
  );
}
