import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Copy,
  FileText,
  Info,
  ListChecks,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { alerts, executiveReport } from "../../data/mockData";
import Badge from "../shared/Badge";
import SectionHeader from "../shared/SectionHeader";

const SEVERITY_META = {
  critical: { icon: ShieldAlert, color: "rose", iconClass: "text-rose-600", ring: "border-rose-400/20 bg-rose-500/10" },
  warning: { icon: AlertTriangle, color: "amber", iconClass: "text-amber-600", ring: "border-star-400/20 bg-star-400/10" },
  info: { icon: Info, color: "sky", iconClass: "text-sky-600", ring: "border-sky-400/20 bg-sky-500/10" },
};

const REPORT_SECTIONS = [
  { key: "summary", icon: FileText },
  { key: "risks", icon: ShieldAlert },
  { key: "opportunities", icon: TrendingUp },
  { key: "actions", icon: ListChecks },
];

export default function AlertsReports() {
  const { t, lang, pick } = useLang();
  const [status, setStatus] = useState("idle"); // idle | generating | ready
  const [step, setStep] = useState(0);
  const [generatedAt, setGeneratedAt] = useState(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const steps = t("alerts.report.generating");

  const generate = () => {
    clearInterval(timer.current);
    setStatus("generating");
    setStep(0);
    setCopied(false);
    let i = 0;
    timer.current = setInterval(() => {
      i += 1;
      if (i < steps.length) {
        setStep(i);
      } else {
        clearInterval(timer.current);
        setGeneratedAt(new Date());
        setStatus("ready");
      }
    }, 650);
  };

  const copyReport = async () => {
    const body = REPORT_SECTIONS.map(
      ({ key }) =>
        `${t(`alerts.report.sections.${key}`)}\n${executiveReport[key][lang]
          .map((b) => `• ${b}`)
          .join("\n")}`
    ).join("\n\n");
    try {
      await navigator.clipboard.writeText(`${t("brand")} — ${t("alerts.report.title")}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions/insecure context) — button simply stays as "Copy".
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title={t("alerts.title")} subtitle={t("alerts.subtitle")} />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Alert log */}
        <div className="panel">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900">
              <BellRing size={16} className="text-amber-600" />
              {t("alerts.logTitle")}
            </h3>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {t("live")}
            </span>
          </div>
          <ul className="mt-4 space-y-3">
            {alerts.map((a) => {
              const m = SEVERITY_META[a.severity];
              const Icon = m.icon;
              return (
                <li key={a.id} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${m.ring}`}>
                    <Icon size={16} className={m.iconClass} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{pick(a.title)}</span>
                      <span className="flex shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-slate-500">
                        {a.unread && <span className="h-1.5 w-1.5 rounded-full bg-star-400" />}
                        {a.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{pick(a.detail)}</p>
                    <Badge color={m.color} className="mt-2">
                      {t(`alerts.severities.${a.severity}`)}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Executive report */}
        <div className="panel flex flex-col">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <FileText size={16} className="text-amber-600" />
            {t("alerts.report.title")}
          </h3>

          {status === "idle" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-star-400/20 bg-star-400/10">
                <Sparkles size={24} className="text-amber-600" />
              </span>
              <p className="max-w-sm text-sm leading-relaxed text-slate-500">
                {t("alerts.report.description")}
              </p>
              <button
                onClick={generate}
                className="mt-1 flex items-center gap-2 rounded-xl bg-star-400 px-5 py-2.5 text-sm font-bold text-night-950 transition-colors hover:bg-star-300"
              >
                <Zap size={15} />
                {t("alerts.report.button")}
              </button>
            </div>
          )}

          {status === "generating" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-14">
              <Loader2 size={28} className="animate-spin text-amber-600" />
              <p className="text-sm text-slate-600">{steps[step]}</p>
              <div className="h-1.5 w-56 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-star-400 transition-all duration-500"
                  style={{ width: `${((step + 1) / steps.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {status === "ready" && (
            <div className="mt-4 flex flex-1 animate-fade-up flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 size={16} />
                  {t("alerts.report.ready")}
                </span>
                <span className="text-[11px] text-slate-500">
                  {t("alerts.report.generatedAt")}:{" "}
                  {generatedAt?.toLocaleString(lang === "ar" ? "ar" : "en-US")}
                </span>
              </div>

              <div className="mt-4 space-y-5">
                {REPORT_SECTIONS.map(({ key, icon: Icon }) => (
                  <section key={key}>
                    <h4 className="flex items-center gap-2 text-xs font-bold tracking-wide text-amber-600">
                      <Icon size={14} />
                      {t(`alerts.report.sections.${key}`)}
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {executiveReport[key][lang].map((item, i) => (
                        <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-600">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-star-400/70" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="mt-6 flex gap-2 border-t border-slate-200 pt-4">
                <button
                  onClick={copyReport}
                  className="chip border-slate-200 bg-slate-100 text-slate-700 hover:text-amber-600"
                >
                  {copied ? <CheckCircle2 size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  {copied ? t("alerts.report.copied") : t("alerts.report.copy")}
                </button>
                <button
                  onClick={generate}
                  className="chip border-slate-200 bg-slate-100 text-slate-700 hover:text-amber-600"
                >
                  <RefreshCw size={13} />
                  {t("alerts.report.regenerate")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
