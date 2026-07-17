import { useState } from "react";
import { CheckCircle2, Rocket, Upload } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useUI } from "../../ui/uiState";
import { createStudy } from "../../lib/studies";
import PageHead from "../ui/PageHead";

const MARKETS = ["ksa", "uae", "eu", "us", "uk", "sg"];
const SECTORS = ["banking", "payments", "crypto", "insurance", "asset_mgmt", "fintech"];
const COMPARE = ["eu", "us", "uk", "sg", "uae", "ksa"];

export default function NewStudy() {
  const { t } = useLang();
  const { setTab } = useUI();
  const [f, setF] = useState({ title: "", description: "", objective: "", targetMarket: "ksa", targetSector: "banking", problem: "", expectedDate: "", compareMarkets: ["eu", "uk"], kpis: "", document: "" });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggleMarket = (m) => setF((s) => ({ ...s, compareMarkets: s.compareMarkets.includes(m) ? s.compareMarkets.filter((x) => x !== m) : [...s.compareMarkets, m] }));

  const submit = (e) => {
    e.preventDefault();
    createStudy({ ...f, kpis: f.kpis.split(",").map((x) => x.trim()).filter(Boolean) });
    setTab("comparison");
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("study.title")} subtitle={t("study.subtitle")} />

      <form onSubmit={submit} className="panel max-w-3xl space-y-5">
        <div>
          <label className="label">{t("study.f.regTitle")}</label>
          <input required className="field" value={f.title} onChange={set("title")} placeholder={t("study.f.regTitleP")} />
        </div>
        <div>
          <label className="label">{t("study.f.description")}</label>
          <textarea className="field resize-y" rows={2} value={f.description} onChange={set("description")} placeholder={t("study.f.descriptionP")} />
        </div>
        <div>
          <label className="label">{t("study.f.objective")}</label>
          <input className="field" value={f.objective} onChange={set("objective")} placeholder={t("study.f.objectiveP")} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("study.f.targetMarket")}</label>
            <select className="field" value={f.targetMarket} onChange={set("targetMarket")}>
              {MARKETS.map((m) => (<option key={m} value={m}>{t(`jur.${m}`)}</option>))}
            </select>
          </div>
          <div>
            <label className="label">{t("study.f.targetSector")}</label>
            <select className="field" value={f.targetSector} onChange={set("targetSector")}>
              {SECTORS.map((s) => (<option key={s} value={s}>{t(`sector.${s}`)}</option>))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">{t("study.f.problem")}</label>
          <textarea className="field resize-y" rows={2} value={f.problem} onChange={set("problem")} placeholder={t("study.f.problemP")} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("study.f.expectedDate")}</label>
            <input type="date" className="field" value={f.expectedDate} onChange={set("expectedDate")} />
          </div>
          <div>
            <label className="label">{t("study.f.kpis")}</label>
            <input className="field" value={f.kpis} onChange={set("kpis")} placeholder={t("study.f.kpisP")} />
          </div>
        </div>

        <div>
          <label className="label">{t("study.f.compareMarkets")}</label>
          <div className="flex flex-wrap gap-1.5">
            {COMPARE.map((m) => {
              const on = f.compareMarkets.includes(m);
              return (
                <button type="button" key={m} onClick={() => toggleMarket(m)} className={`chip ${on ? "border-gold/40 bg-gold/10 text-gold" : "border-silver/15 text-silver-400 hover:text-white"}`}>
                  {on && <CheckCircle2 size={12} />}{t(`jur.${m}`)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="label">{t("study.f.upload")}</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-silver/20 bg-midnight-950/40 px-3.5 py-3 text-sm text-silver-400 hover:border-azure/40">
            <Upload size={15} />
            <span>{f.document || t("study.f.document")}</span>
            <input type="file" className="hidden" onChange={(e) => setF((s) => ({ ...s, document: e.target.files?.[0]?.name || "" }))} />
          </label>
        </div>

        <div className="border-t border-silver/10 pt-4">
          <button type="submit" className="btn-gold"><Rocket size={15} />{t("study.start")}</button>
        </div>
      </form>
    </div>
  );
}
