import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useLang } from "../i18n/LanguageContext";
import { MODULES, useUI } from "../ui/uiState";
import { PRECEDENTS, getStudies, setCurrentId } from "../lib/studies";

export default function CommandPalette() {
  const { t } = useLang();
  const { paletteOpen, setPaletteOpen, setTab, setFocusReg } = useUI();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPaletteOpen]);

  useEffect(() => {
    if (paletteOpen) { setQ(""); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [paletteOpen]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const mods = MODULES.filter((m) => !s || t(`nav.${m.id}`).toLowerCase().includes(s)).map((m) => ({ type: "mod", id: m.id, label: t(`nav.${m.id}`) }));
    const studies = getStudies().filter((st) => !s || st.title.toLowerCase().includes(s)).slice(0, 4).map((st) => ({ type: "study", id: st.id, label: st.title }));
    const precs = PRECEDENTS.filter((p) => !s || p.name.toLowerCase().includes(s) || p.authority.toLowerCase().includes(s)).slice(0, 5).map((p) => ({ type: "prec", id: p.id, label: p.name, sub: p.authority }));
    return [...mods, ...studies, ...precs];
  }, [q, t]);

  const go = (item) => {
    if (!item) return;
    if (item.type === "mod") setTab(item.id);
    else if (item.type === "study") { setCurrentId(item.id); setTab("comparison"); }
    else { setFocusReg(item.id); setTab("library"); }
    setPaletteOpen(false);
  };

  const groupLabel = (type) => (type === "mod" ? t("palette.modules") : type === "study" ? t("palette.studies") : t("palette.precedents"));

  if (!paletteOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-midnight-950/70 px-4 pt-[12vh] backdrop-blur-sm" onClick={() => setPaletteOpen(false)}>
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-silver/15 bg-midnight-850/95 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-silver/10 px-4">
          <Search size={16} className="text-silver-600" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter") { e.preventDefault(); go(results[idx]); }
            }}
            placeholder={t("palette.placeholder")}
            className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-silver-600"
          />
          <kbd className="hidden rounded border border-silver/15 px-1.5 py-0.5 text-[10px] text-silver-600 sm:block">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <div className="px-3 py-6 text-center text-sm text-silver-600">{t("palette.none")}</div>}
          {results.map((r, i) => (
            <button key={r.type + r.id} onMouseEnter={() => setIdx(i)} onClick={() => go(r)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start ${i === idx ? "bg-silver/10" : ""}`}>
              <span className={`w-16 shrink-0 text-[10px] font-semibold uppercase ${r.type === "mod" ? "text-azure" : r.type === "study" ? "text-emerald-300" : "text-gold"}`}>{groupLabel(r.type)}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-white">{r.label}{r.sub && <span className="text-silver-600"> · {r.sub}</span>}</span>
              <ArrowRight size={14} className="shrink-0 text-silver-600" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
