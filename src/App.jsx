import { useEffect, useRef, useState } from "react";
import { LanguageProvider, useLang } from "./i18n/LanguageContext";
import { MODULES, UIContext } from "./ui/uiState";
import Constellation from "./components/Constellation";
import CommandPalette from "./components/CommandPalette";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./components/dashboard/Dashboard";
import NewStudy from "./components/study/NewStudy";
import Library from "./components/library/Library";
import MarketComparison from "./components/comparison/MarketComparison";
import SimulationLab from "./components/simulation/SimulationLab";
import RiskCenter from "./components/risk/RiskCenter";
import AiAssistant from "./components/assistant/AiAssistant";
import Reports from "./components/reports/Reports";
import AuditTrail from "./components/audit/AuditTrail";

const VIEWS = {
  dashboard: Dashboard,
  study: NewStudy,
  library: Library,
  comparison: MarketComparison,
  simulation: SimulationLab,
  risk: RiskCenter,
  assistant: AiAssistant,
  reports: Reports,
  audit: AuditTrail,
};

function Watermark({ active }) {
  const ref = useRef(null);
  useEffect(() => {
    const onMove = (e) => {
      if (!ref.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 16;
      const y = (e.clientY / window.innerHeight - 0.5) * 16;
      ref.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div ref={ref} className="absolute -end-[8%] top-[6%] w-[68vw] max-w-[820px] opacity-[0.06] transition-transform duration-500 ease-out">
        <Constellation active={active} className="w-full" />
      </div>
    </div>
  );
}

function Intro() {
  const { t } = useLang();
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-midnight-950" style={{ animation: "intro-out 0.7s ease-in 1.9s forwards" }}>
      <div className="w-60 animate-star-in"><Constellation className="w-full" /></div>
      <div className="mt-5 text-2xl font-bold tracking-[0.35em] text-white" style={{ animation: "fade-up 0.8s ease-out 0.7s both" }}>{t("brand")}</div>
      <div className="mt-1.5 text-[11px] uppercase tracking-[0.28em] text-gold" style={{ animation: "fade-up 0.8s ease-out 1.1s both" }}>{t("intro.tagline")}</div>
    </div>
  );
}

function Shell() {
  const { t } = useLang();
  const [tab, setTab] = useState("dashboard");
  const [analyzing, setAnalyzing] = useState(false);
  const [focusReg, setFocusReg] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const tm = setTimeout(() => setIntro(false), 2600);
    return () => clearTimeout(tm);
  }, []);

  const View = VIEWS[tab];
  const activeIndex = MODULES.findIndex((m) => m.id === tab);

  return (
    <UIContext.Provider value={{ tab, setTab, analyzing, setAnalyzing, focusReg, setFocusReg, paletteOpen, setPaletteOpen }}>
      {intro && <Intro />}
      <Watermark active={activeIndex} />
      <CommandPalette />
      <div className="relative min-h-screen">
        <Navbar />
        <main className="relative mx-auto max-w-7xl px-5 py-8">
          <div key={tab} className="animate-fade-up">
            <View setAnalyzing={setAnalyzing} />
          </div>
        </main>
        <footer className="relative border-t border-silver/10 py-6 text-center text-xs text-silver-600">{t("common.footer")}</footer>
      </div>
    </UIContext.Provider>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Shell />
    </LanguageProvider>
  );
}
