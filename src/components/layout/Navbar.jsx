import { FileText, Globe, LayoutGrid, Scale, ShieldAlert, Sparkles } from "lucide-react";
import { MODULES, useUI } from "../../ui/uiState";
import Constellation from "../Constellation";

const ICONS = {
  dashboard: LayoutGrid,
  regulations: Scale,
  intelligence: Globe,
  risk: ShieldAlert,
  assistant: Sparkles,
  reports: FileText,
};

export default function Navbar() {
  const { tab, setTab, analyzing } = useUI();
  const activeIndex = MODULES.findIndex((m) => m.id === tab);

  const Tab = (m) => {
    const Icon = ICONS[m.id];
    const on = tab === m.id;
    return (
      <button
        key={m.id}
        onClick={() => setTab(m.id)}
        className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          on ? "bg-silver/10 text-white" : "text-silver-400 hover:bg-silver/5 hover:text-white"
        }`}
      >
        <Icon size={15} className={on ? "text-gold" : ""} />
        {m.label}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-silver/10 bg-midnight-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5">
        <div className="flex items-center gap-3">
          <Constellation active={activeIndex} analyzing={analyzing} className="h-9 w-14" />
          <div className="leading-tight">
            <div className="text-base font-bold tracking-[0.15em] text-white">THURAYA</div>
            <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold/80">
              Regulatory Intelligence
            </div>
          </div>
        </div>
        <nav className="ms-6 hidden items-center gap-1 lg:flex">{MODULES.map(Tab)}</nav>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">{MODULES.map(Tab)}</nav>
    </header>
  );
}
