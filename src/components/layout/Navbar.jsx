import { BellRing, CandlestickChart, Languages, LayoutDashboard, Scale } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";

// The Thuraya mark — a seven-star cluster echoing the Pleiades constellation.
export function ThurayaMark({ className = "h-8 w-8" }) {
  const stars = [
    [12, 3.5, 1.8],
    [6.5, 8, 1.2],
    [17.5, 7, 1.4],
    [10, 12.5, 1.6],
    [16, 14.5, 1.1],
    [5, 17, 1.0],
    [12.5, 19.5, 1.3],
  ];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polyline
        points="12,3.5 6.5,8 10,12.5 17.5,7 16,14.5 12.5,19.5 5,17"
        fill="none"
        stroke="#f6c453"
        strokeOpacity="0.25"
        strokeWidth="0.6"
      />
      {stars.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#f6c453" opacity={0.55 + (r - 1) * 0.5} />
      ))}
    </svg>
  );
}

const NAV_TABS = [
  { id: "overview", icon: LayoutDashboard },
  { id: "fx", icon: CandlestickChart },
  { id: "regulatory", icon: Scale },
  { id: "alerts", icon: BellRing },
];

export default function Navbar({ tab, onTab }) {
  const { t, lang, setLang, isRTL } = useLang();

  const tabButton = ({ id, icon: Icon }) => (
    <button
      key={id}
      onClick={() => onTab(id)}
      className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        tab === id ? "bg-night-800 text-star-300" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
      }`}
    >
      <Icon size={16} />
      {t(`nav.${id}`)}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-night-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <div className="flex items-center gap-2.5">
          <ThurayaMark />
          <div className="leading-tight">
            <div className="text-lg font-extrabold tracking-wide text-white">{t("brand")}</div>
            <div
              className={`text-[10px] font-medium text-star-400/80 ${
                isRTL ? "" : "uppercase tracking-widest"
              }`}
            >
              {t("tagline")}
            </div>
          </div>
        </div>

        <nav className="ms-8 hidden items-center gap-1 lg:flex">{NAV_TABS.map(tabButton)}</nav>

        <div className="ms-auto flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-xs font-semibold text-emerald-400 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {t("live")}
          </span>
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="chip border-white/10 bg-white/5 text-slate-200 hover:border-star-400/40 hover:text-star-300"
          >
            <Languages size={13} />
            {t("langToggle")}
          </button>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">{NAV_TABS.map(tabButton)}</nav>
    </header>
  );
}
