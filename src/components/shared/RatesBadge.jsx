import { useLang } from "../../i18n/LanguageContext";
import { getRatesSource } from "../../lib/fx";

// Small pill showing whether base-currency conversions use live or static rates.
export default function RatesBadge() {
  const { t } = useLang();
  const live = getRatesSource() !== "static";
  return (
    <span
      className={`chip ${
        live ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-500"
      }`}
      title={live ? t("common.liveRatesHint") : t("common.demoRatesHint")}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-slate-400"}`} />
      {live ? t("common.liveRates") : t("common.demoRates")}
    </span>
  );
}
