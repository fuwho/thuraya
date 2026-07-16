import { useMemo, useState } from "react";
import { Brain, ChevronDown, FileText, Paperclip, Plus, RotateCcw, Search, StickyNote, Users, X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { fmtMoney } from "../../lib/fx";
import { buildMemory } from "../../lib/memory";
import { KNOWLEDGE_TYPES, getKnowledge, resetKnowledge, saveKnowledge, uid } from "../../lib/knowledge";
import SectionHeader from "../shared/SectionHeader";

const INPUT =
  "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white";

const TYPE_ICON = { report: FileText, meeting: Users, file: Paperclip, note: StickyNote };
const TYPE_COLOR = {
  report: "#0284c7",
  meeting: "#059669",
  file: "#d97706",
  note: "#7c3aed",
};

function MemoryPanel() {
  const { t } = useLang();
  const m = buildMemory();
  const b = m.base;
  const tiles = [
    { label: t("knowledge.mem.cash"), value: fmtMoney(m.totalCash, b) },
    { label: t("knowledge.mem.portfolio"), value: fmtMoney(m.pv, b) },
    { label: t("knowledge.mem.pnl"), value: `${m.pnlPct >= 0 ? "+" : ""}${m.pnlPct.toFixed(1)}%` },
    { label: t("knowledge.mem.items"), value: String(m.knowledge.length) },
  ];
  return (
    <div className="panel border-star-400/30 bg-amber-50/40">
      <div className="flex items-center gap-2">
        <Brain size={16} className="text-amber-600" />
        <h3 className="font-semibold text-slate-900">{t("knowledge.mem.title")}</h3>
      </div>
      <p className="mt-0.5 text-xs text-slate-500">{t("knowledge.mem.subtitle")}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">{tile.label}</div>
            <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900" dir="ltr">{tile.value}</div>
          </div>
        ))}
      </div>
      {m.alloc && (
        <div className="mt-3 text-xs text-slate-500">
          <span className="font-semibold text-slate-600">{t("knowledge.mem.alloc")}:</span> {m.alloc}
          {m.topHolding ? ` · ${t("knowledge.mem.top")}: ${m.topHolding.name}` : ""}
        </div>
      )}
    </div>
  );
}

export default function KnowledgeCenter() {
  const { t } = useLang();
  const [items, setItems] = useState(() => getKnowledge());
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const commit = (next) => {
    setItems(next);
    saveKnowledge(next);
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (filter === "all" ? true : i.type === filter))
      .filter((i) =>
        !q
          ? true
          : `${i.title} ${i.summary} ${(i.tags || []).join(" ")}`.toLowerCase().includes(q)
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [items, filter, query]);

  const counts = useMemo(() => {
    const c = { all: items.length };
    for (const ty of KNOWLEDGE_TYPES) c[ty] = items.filter((i) => i.type === ty).length;
    return c;
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader title={t("knowledge.title")} subtitle={t("knowledge.subtitle")} />
        <button onClick={() => commit(resetKnowledge())} className="chip border-slate-200 bg-slate-100 text-slate-600 hover:text-amber-600">
          <RotateCcw size={13} />
          {t("knowledge.reset")}
        </button>
      </div>

      <MemoryPanel />

      {/* Filters + search */}
      <div className="flex flex-wrap items-center gap-2">
        {["all", ...KNOWLEDGE_TYPES].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip ${
              filter === f
                ? "border-star-400/40 bg-amber-50 text-amber-700"
                : "border-slate-200 bg-slate-100 text-slate-500 hover:text-slate-700"
            }`}
          >
            {f === "all" ? t("knowledge.filters.all") : t(`knowledge.types.${f}`)}
            <span className="rounded-full bg-white px-1.5 text-[10px] tabular-nums">{counts[f] || 0}</span>
          </button>
        ))}
        <div className="ms-auto flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <Search size={14} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("knowledge.search")}
            className="bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {list.map((it) => {
          const Icon = TYPE_ICON[it.type] || FileText;
          const color = TYPE_COLOR[it.type] || "#64748b";
          const open = openId === it.id;
          return (
            <div key={it.id} className="panel">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border" style={{ borderColor: `${color}33`, backgroundColor: `${color}12` }}>
                  <Icon size={18} style={{ color }} />
                </span>
                <button onClick={() => setOpenId(open ? null : it.id)} className="min-w-0 flex-1 text-start">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold text-slate-900">{it.title}</span>
                    <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style={{ color, backgroundColor: `${color}14` }}>
                      {t(`knowledge.types.${it.type}`)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                    <span>{it.date}</span>
                    {(it.tags || []).map((tag) => (
                      <span key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500">#{tag}</span>
                    ))}
                  </div>
                </button>
                <button onClick={() => setOpenId(open ? null : it.id)} className="text-slate-400 hover:text-slate-600">
                  <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                <button onClick={() => commit(items.filter((x) => x.id !== it.id))} aria-label="remove" className="text-slate-400 hover:text-rose-600">
                  <X size={15} />
                </button>
              </div>
              {open && (
                <p className="mt-3 animate-fade-up border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                  {it.summary}
                </p>
              )}
            </div>
          );
        })}
        {list.length === 0 && <div className="panel text-sm text-slate-400">{t("knowledge.empty")}</div>}
      </div>

      <AddItem onAdd={(item) => commit([item, ...items])} />
    </div>
  );
}

function AddItem({ onAdd }) {
  const { t } = useLang();
  const [type, setType] = useState("report");
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [summary, setSummary] = useState("");

  const add = () => {
    if (!title.trim()) return;
    onAdd({
      id: uid(),
      type,
      title: title.trim(),
      date: new Date().toISOString().slice(0, 10),
      tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
      summary: summary.trim(),
    });
    setTitle("");
    setTags("");
    setSummary("");
  };

  return (
    <div className="panel">
      <div className="flex items-center gap-2">
        <Plus size={16} className="text-amber-600" />
        <h3 className="font-semibold text-slate-900">{t("knowledge.add.title")}</h3>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select className={INPUT} value={type} onChange={(e) => setType(e.target.value)}>
          {KNOWLEDGE_TYPES.map((ty) => (
            <option key={ty} value={ty}>{t(`knowledge.types.${ty}`)}</option>
          ))}
        </select>
        <input className={`${INPUT} min-w-[10rem] flex-1`} placeholder={t("knowledge.add.name")} value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={`${INPUT} min-w-[8rem] flex-1`} placeholder={t("knowledge.add.tags")} value={tags} onChange={(e) => setTags(e.target.value)} />
      </div>
      <textarea className={`${INPUT} mt-2 w-full`} rows={2} placeholder={t("knowledge.add.summary")} value={summary} onChange={(e) => setSummary(e.target.value)} />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] text-slate-400">{t("knowledge.add.fileNote")}</span>
        <button onClick={add} className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100">
          <Plus size={13} />
          {t("knowledge.add.button")}
        </button>
      </div>
    </div>
  );
}
