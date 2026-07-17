import { ExternalLink } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import EvidenceBadge from "./EvidenceBadge";

export default function SourceCard({ s }) {
  const { t } = useLang();
  return (
    <div className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-medium text-white">{s.name}</div>
          <div className="mt-0.5 text-[11px] text-silver-600" dir="ltr">{s.type} · {t(`jurShort.${s.jurisdiction}`)} · {s.date}</div>
        </div>
        <EvidenceBadge level={s.strength} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-silver-600">
        <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-azure hover:underline">
          <ExternalLink size={11} /> {t("study.source")}
        </a>
        <span>{t("study.accessed")}: {s.accessed}</span>
      </div>
    </div>
  );
}
