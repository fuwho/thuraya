import PageHead from "../ui/PageHead";

const REGISTER = [
  { area: "AML / CFT transaction monitoring", score: 78 },
  { area: "KYC / beneficial ownership", score: 52 },
  { area: "Sanctions screening", score: 66 },
  { area: "Capital adequacy (Basel III)", score: 31 },
  { area: "Data privacy & localisation", score: 58 },
  { area: "Third-party / vendor risk", score: 44 },
];

const GAPS = [
  "No automated screening against the latest sanctions lists (EU 12th package).",
  "KYC refresh cycle exceeds 24 months for 14% of corporate clients.",
  "Model-risk documentation missing for the AML transaction-scoring engine.",
  "Incomplete records of processing activities under GDPR Article 30.",
];

const bar = (s) => (s >= 67 ? "bg-rose-400" : s >= 40 ? "bg-gold" : "bg-azure");
const overall = Math.round(REGISTER.reduce((a, b) => a + b.score, 0) / REGISTER.length);

export default function RiskCenter() {
  return (
    <div className="space-y-6">
      <PageHead title="Risk Analysis" subtitle="Compliance risk scoring, gap analysis and internal controls." />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel flex flex-col items-center justify-center py-8 text-center">
          <div className="text-xs font-medium uppercase tracking-wide text-silver-400">Overall compliance risk</div>
          <div className="mt-2 text-5xl font-bold tabular-nums text-white">{overall}</div>
          <div className="mt-1 text-xs text-silver-600">/ 100 · Elevated</div>
        </div>

        <div className="panel lg:col-span-2">
          <h3 className="font-semibold">Risk register</h3>
          <div className="mt-4 space-y-3">
            {REGISTER.map((r) => (
              <div key={r.area} className="flex items-center gap-3">
                <span className="w-56 shrink-0 truncate text-sm text-silver-400">{r.area}</span>
                <div className="h-2 flex-1 rounded-full bg-silver/10">
                  <div className={`h-full rounded-full ${bar(r.score)}`} style={{ width: `${r.score}%` }} />
                </div>
                <span className="w-8 text-end text-sm tabular-nums text-white">{r.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <h3 className="font-semibold">Regulatory gap analysis</h3>
        <ul className="mt-4 space-y-2.5">
          {GAPS.map((g, i) => (
            <li key={i} className="flex gap-3 text-sm text-silver">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              {g}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
