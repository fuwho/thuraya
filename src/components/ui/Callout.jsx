import { AlertTriangle, BookOpen, CheckCircle2, FlaskConical, HelpCircle, Info } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";

// Enforces the platform's evidence separation: verified fact vs historical
// evidence vs analytical finding vs assumption vs data limitation vs scenario.
const KINDS = {
  fact: { color: "border-emerald-500/25 text-emerald-300", icon: CheckCircle2 },
  evidence: { color: "border-azure/25 text-azure", icon: BookOpen },
  finding: { color: "border-gold/25 text-gold", icon: Info },
  assumption: { color: "border-silver/20 text-silver-400", icon: HelpCircle },
  limitation: { color: "border-rose-500/25 text-rose-300", icon: AlertTriangle },
  scenario: { color: "border-azure/25 text-azure", icon: FlaskConical },
};

export default function Callout({ kind = "finding", title, children }) {
  const { t } = useLang();
  const k = KINDS[kind] || KINDS.finding;
  const Icon = k.icon;
  return (
    <div className={`rounded-lg border ${k.color} bg-silver/[0.02] p-3.5`}>
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
        <Icon size={13} /> {title || t(`callout.${kind}`)}
      </div>
      <div className="mt-1.5 text-sm leading-relaxed text-silver">{children}</div>
    </div>
  );
}
