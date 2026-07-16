import { useState } from "react";
import { Building2, Check, Save } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { EMPTY_PROFILE, getProfile, saveProfile } from "../../lib/store";
import SectionHeader from "../shared/SectionHeader";

const TYPES = ["bank", "government", "corporate", "fund"];

export default function CompanyProfile() {
  const { t } = useLang();
  const [form, setForm] = useState(() => ({ ...EMPTY_PROFILE, ...(getProfile() || {}) }));
  const [saved, setSaved] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSaved(false);
  };

  const submit = (e) => {
    e.preventDefault();
    saveProfile(form);
    setSaved(true);
  };

  const field =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white";
  const label = "mb-1.5 block text-xs font-semibold text-slate-500";

  return (
    <div className="space-y-6">
      <SectionHeader title={t("profile.title")} subtitle={t("profile.subtitle")} />

      <form onSubmit={submit} className="panel max-w-2xl space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-star-400/30 bg-amber-50">
            <Building2 size={18} className="text-amber-600" />
          </span>
          <div>
            <div className="font-semibold text-slate-900">{t("profile.cardTitle")}</div>
            <div className="text-xs text-slate-500">{t("profile.cardHint")}</div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label}>{t("profile.name")}</label>
            <input className={field} value={form.name} onChange={set("name")} placeholder={t("profile.namePlaceholder")} />
          </div>

          <div>
            <label className={label}>{t("profile.type")}</label>
            <select className={field} value={form.type} onChange={set("type")}>
              {TYPES.map((ty) => (
                <option key={ty} value={ty}>
                  {t(`profile.types.${ty}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={label}>{t("profile.currency")}</label>
            <input className={field} value={form.baseCurrency} onChange={set("baseCurrency")} placeholder="USD" />
          </div>

          <div className="sm:col-span-2">
            <label className={label}>{t("profile.sector")}</label>
            <input className={field} value={form.sector} onChange={set("sector")} placeholder={t("profile.sectorPlaceholder")} />
          </div>

          <div className="sm:col-span-2">
            <label className={label}>{t("profile.priorities")}</label>
            <textarea className={field} rows={2} value={form.priorities} onChange={set("priorities")} placeholder={t("profile.prioritiesPlaceholder")} />
          </div>

          <div className="sm:col-span-2">
            <label className={label}>{t("profile.notes")}</label>
            <textarea className={field} rows={3} value={form.notes} onChange={set("notes")} placeholder={t("profile.notesPlaceholder")} />
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-star-400 px-5 py-2.5 text-sm font-bold text-night-950 transition-colors hover:bg-star-300"
          >
            <Save size={15} />
            {t("profile.save")}
          </button>
          {saved && (
            <span className="flex animate-fade-up items-center gap-1.5 text-sm font-semibold text-emerald-600">
              <Check size={15} />
              {t("profile.saved")}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
