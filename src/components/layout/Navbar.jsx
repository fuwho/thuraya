import { BookOpen, ClipboardList, FileText, FlaskConical, LayoutGrid, Languages, ListChecks, Scale, Search, ShieldAlert, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { MODULES, useUI } from "../../ui/uiState";
import Constellation from "../Constellation";

const ICONS = {
  dashboard: LayoutGrid,
  study: ClipboardList,
  library: BookOpen,
  comparison: Scale,
  simulation: FlaskConical,
  risk: ShieldAlert,
  assistant: Sparkles,
  reports: FileText,
  audit: ListChecks,
};

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const { tab, setTab, analyzing, setPaletteOpen } = useUI();
  const activeIndex = MODULES.findIndex((m) => m.id === tab);

  return (
    <header className="sticky top-0 z-40 border-b border-silver/10 bg-midnight-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <div className="flex shrink-0 items-center gap-2.5">
          <Constellation active={activeIndex} analyzing={analyzing} className="h-8 w-12" />
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-[0.14em] text-white">{t("brand")}</div>
            <div className="text-[9px] font-medium uppercase tracking-[0.18em] text-gold/80">{t("tagline")}</div>
          </div>
        </div>

        <nav className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          {MODULES.map((m) => {
            const Icon = ICONS[m.id];
            const on = tab === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setTab(m.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  on ? "bg-silver/10 text-white" : "text-silver-400 hover:bg-silver/5 hover:text-white"
                }`}
              >
                <Icon size={14} className={on ? "text-gold" : ""} />
                {t(`nav.${m.id}`)}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setPaletteOpen(true)} className="hidden items-center gap-1.5 rounded-lg border border-silver/[0.12] bg-silver/[0.04] px-2.5 py-2 text-xs text-silver-400 transition-colors hover:text-white xl:flex">
            <Search size={13} />
            <kbd className="rounded border border-silver/15 px-1 text-[10px]">⌘K</kbd>
          </button>
          <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="chip border-silver/15 text-silver-400 hover:border-gold/40 hover:text-gold">
            <Languages size={13} />
            {t("langToggle")}
          </button>
        </div>
      </div>
    </header>
  );
}
