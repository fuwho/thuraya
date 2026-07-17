import { useLang } from "../../i18n/LanguageContext";
import { STRENGTH } from "../../lib/studies";
import Badge from "./Badge";

export default function EvidenceBadge({ level = "insufficient" }) {
  const { t } = useLang();
  return <Badge tone={STRENGTH[level]?.tone || "neutral"}>{t(`strength.${level}`)}</Badge>;
}
