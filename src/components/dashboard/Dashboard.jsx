import { FileText, Globe, Scale, ShieldAlert } from "lucide-react";
import { regulations } from "../../data/mockData";
import { useUI } from "../../ui/uiState";
import PageHead from "../ui/PageHead";

const en = (f) => (f && typeof f === "object" ? f.en : f);

function Stat({ label, value, sub, icon: Icon }) {
  return (
    <div className="panel">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-silver-400">{label}</span>
        <Icon size={16} className="text-gold" />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-white">{value}</div>
      <div className="mt-1 text-[11px] text-silver-600">{sub}</div>
    </div>
  );
}

const RISK = [
  ["AML / CFT", 78, "bg-rose-400"],
  ["KYC / Onboarding", 52, "bg-gold"],
  ["Sanctions screening", 66, "bg-rose-400"],
  ["Data / Privacy", 58, "bg-gold"],
];

export default function Dashboard() {
  const { setTab } = useUI();
  const recent = regulations.slice(0, 4);
  const high = regulations.filter((r) => r.impact === "high").length;

  return (
    <div className="space-y-6">
      <PageHead title="Regulatory Dashboard" subtitle="Your regulatory and compliance posture at a glance." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Tracked regulations" value={regulations.length} sub="across jurisdictions" icon={Scale} />
        <Stat label="High-impact updates" value={high} sub="require review" icon={ShieldAlert} />
        <Stat label="Jurisdictions monitored" value="12" sub="EU · US · UK · GCC · APAC" icon={Globe} />
        <Stat label="Reports this month" value="8" sub="executive-ready" icon={FileText} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Recent regulatory updates</h3>
            <button onClick={() => setTab("regulations")} className="text-xs text-azure hover:underline">
              View all
            </button>
          </div>
          <ul className="mt-3 divide-y divide-silver/10">
            {recent.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-3">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    r.impact === "high" ? "bg-rose-400" : r.impact === "medium" ? "bg-gold" : "bg-azure"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-white">{en(r.title)}</div>
                  <div className="mt-0.5 text-xs text-silver-600">
                    {en(r.region)} · {r.authority} · {r.date}
                  </div>
                </div>
                <span className="chip border-silver/15 capitalize text-silver-400">{r.impact}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h3 className="font-semibold">Compliance risk snapshot</h3>
          <div className="mt-4 space-y-3">
            {RISK.map(([k, v, c]) => (
              <div key={k}>
                <div className="flex justify-between text-xs">
                  <span className="text-silver-400">{k}</span>
                  <span className="tabular-nums text-white">{v}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-silver/10">
                  <div className={`h-full rounded-full ${c}`} style={{ width: `${v}%` }} />
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setTab("risk")} className="btn-ghost mt-5 w-full">
            Open Risk Analysis
          </button>
        </div>
      </div>
    </div>
  );
}
