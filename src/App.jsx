import { useState } from "react";
import { Loader2 } from "lucide-react";
import { LanguageProvider, useLang } from "./i18n/LanguageContext";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import AuthScreen from "./components/auth/AuthScreen";
import Navbar from "./components/layout/Navbar";
import TickerBar from "./components/layout/TickerBar";
import Overview from "./components/dashboard/Overview";
import AiChat from "./components/chat/AiChat";
import Treasury from "./components/treasury/Treasury";
import Portfolio from "./components/portfolio/Portfolio";
import StressTest from "./components/stress/StressTest";
import KnowledgeCenter from "./components/knowledge/KnowledgeCenter";
import FxSignals from "./components/fx/FxSignals";
import RegPulse from "./components/regulatory/RegPulse";
import AlertsReports from "./components/alerts/AlertsReports";
import CompanyProfile from "./components/profile/CompanyProfile";

const VIEWS = {
  overview: Overview,
  chat: AiChat,
  treasury: Treasury,
  portfolio: Portfolio,
  stress: StressTest,
  knowledge: KnowledgeCenter,
  fx: FxSignals,
  regulatory: RegPulse,
  alerts: AlertsReports,
  profile: CompanyProfile,
};

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-star-400/10 blur-3xl" />
      <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
    </div>
  );
}

function Shell() {
  const [tab, setTab] = useState("overview");
  const { t } = useLang();
  const View = VIEWS[tab];

  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <Navbar tab={tab} onTab={setTab} />
      <TickerBar />
      <main className="relative mx-auto max-w-7xl px-4 py-8">
        {/* key={tab} remounts the view → fade-up entrance + canonical state per visit */}
        <div key={tab} className="animate-fade-up">
          <View onTab={setTab} />
        </div>
      </main>
      <footer className="relative border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>{t("common.demoNotice")}</p>
        <p className="mt-1">{t("common.footer")}</p>
      </footer>
    </div>
  );
}

function Gate() {
  const { loading, configured, user } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-star-400" size={28} />
      </div>
    );
  }
  if (configured && !user) return <AuthScreen />;
  return <Shell />;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </LanguageProvider>
  );
}
