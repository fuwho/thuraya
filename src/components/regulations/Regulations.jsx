import { useMemo, useState } from "react";
import { ChevronDown, Scale, Search, Sparkles } from "lucide-react";
import { regulations } from "../../data/mockData";
import { useUI } from "../../ui/uiState";
import PageHead from "../ui/PageHead";

const en = (f) => (f && typeof f === "object" ? f.en : f);
const IMPACTS = ["all", "high", "medium", "low"];
const impactClass = (i) =>
  i === "high" ? "border-rose-500/30 text-rose-300" : i === "medium" ? "border-gold/30 text-gold" : "border-azure/30 text-azure";

export default function Regulations() {
  const { setTab } = useUI();
  const [q, setQ] = useState("");
  const [imp, setImp] = useState("all");
  const [open, setOpen] = useState(regulations[0]?.id);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return regulations
      .filter((r) => imp === "all" || r.impact === imp)
      .filter((r) => !s || `${en(r.title)} ${en(r.summary)} ${r.authority} ${en(r.region)}`.toLowerCase().includes(s));
  }, [q, imp]);

  return (
    <div className="space-y-6">
      <PageHead title="Regulations" subtitle="Search, compare and analyse financial laws and regulatory updates." />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-silver/15 bg-midnight-950/50 px-3">
          <Search size={15} className="text-silver-600" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search regulations, authorities, jurisdictions…"
            className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-silver-600"
          />
        </div>
        {IMPACTS.map((f) => (
          <button
            key={f}
            onClick={() => setImp(f)}
            className={`chip capitalize ${imp === f ? "border-gold/40 bg-gold/10 text-gold" : "border-silver/15 text-silver-400 hover:text-white"}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((r) => {
          const isOpen = open === r.id;
          return (
            <div key={r.id} className="panel">
              <button onClick={() => setOpen(isOpen ? null : r.id)} className="flex w-full items-center gap-4 text-start">
                <span className="hidden h-10 w-10 items-center justify-center rounded-lg border border-silver/12 bg-midnight-950/40 sm:flex">
                  <Scale size={17} className="text-silver-400" />
                </span>
                <span className="flex-1">
                  <span className="block font-medium text-white">{en(r.title)}</span>
                  <span className="mt-0.5 block text-xs text-silver-600">
                    {en(r.region)} · {r.authority} · {r.date}
                  </span>
                </span>
                <span className={`chip capitalize ${impactClass(r.impact)}`}>{r.impact}</span>
                <ChevronDown size={16} className={`text-silver-600 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="mt-4 animate-fade-up space-y-4 border-t border-silver/10 pt-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-gold">
                      <Sparkles size={13} /> AI Summary
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-silver">{en(r.summary)}</p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-silver-400">Affected sectors</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {r.sectors.map((s, i) => (
                          <span key={i} className="chip border-silver/15 text-silver-400">{en(s)}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-silver-400">Impact score</div>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-lg font-bold tabular-nums text-white">{r.score}</span>
                        <span className="text-xs text-silver-600">/10</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setTab("assistant")} className="btn-ghost">
                    <Sparkles size={13} /> Explain or compare in AI Assistant
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {list.length === 0 && <div className="panel text-sm text-silver-600">No regulations match your search.</div>}
      </div>
    </div>
  );
}
