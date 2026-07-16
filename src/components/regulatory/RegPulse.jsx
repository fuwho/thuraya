import { useState } from "react";
import { ChevronDown, Landmark, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { regulations } from "../../data/mockData";
import Badge from "../shared/Badge";
import SectionHeader from "../shared/SectionHeader";

const IMPACT_META = {
  high: { color: "rose", seg: "bg-rose-400" },
  medium: { color: "amber", seg: "bg-star-400" },
  low: { color: "emerald", seg: "bg-emerald-400" },
};

const FILTERS = ["all", "high", "medium", "low"];

const counts = regulations.reduce(
  (acc, r) => {
    acc.all += 1;
    acc[r.impact] += 1;
    return acc;
  },
  { all: 0, high: 0, medium: 0, low: 0 }
);

export default function RegPulse() {
  const { t, pick } = useLang();
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(regulations[0].id);

  const list = filter === "all" ? regulations : regulations.filter((r) => r.impact === filter);

  return (
    <div className="space-y-6">
      <SectionHeader title={t("regulatory.title")} subtitle={t("regulatory.subtitle")} />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip ${
              filter === f
                ? "border-star-400/40 bg-star-400/10 text-amber-600"
                : "border-slate-200 bg-slate-100 text-slate-500 hover:text-slate-700"
            }`}
          >
            {t(`regulatory.filters.${f}`)}
            <span className="rounded-full bg-slate-200 px-1.5 text-[10px] tabular-nums">{counts[f]}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((r) => {
          const m = IMPACT_META[r.impact];
          const open = openId === r.id;
          return (
            <div key={r.id} className="panel">
              <button
                onClick={() => setOpenId(open ? null : r.id)}
                className="flex w-full items-center gap-4 text-start"
              >
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 sm:flex">
                  <Landmark size={18} className="text-slate-500" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-slate-900">{pick(r.title)}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {pick(r.region)} · {r.authority} · {r.date}
                  </span>
                </span>
                <Badge color={m.color}>{t(`regulatory.impact.${r.impact}`)}</Badge>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>

              {open && (
                <div className="mt-4 animate-fade-up space-y-4 border-t border-slate-200 pt-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
                      <Sparkles size={14} />
                      {t("regulatory.aiSummary")}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{pick(r.summary)}</p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">{t("regulatory.sectors")}</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {r.sectors.map((s, i) => (
                          <span key={i} className="chip border-slate-200 bg-slate-100 text-slate-600">
                            {pick(s)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">{t("regulatory.impactScore")}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex gap-1" dir="ltr">
                          {Array.from({ length: 10 }, (_, i) => (
                            <span
                              key={i}
                              className={`h-2.5 w-2 rounded-sm ${
                                i < Math.round(r.score) ? m.seg : "bg-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-bold tabular-nums text-slate-900">{r.score}</span>
                        <span className="text-xs text-slate-500">/10</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
