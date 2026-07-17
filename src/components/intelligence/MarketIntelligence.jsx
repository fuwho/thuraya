import PageHead from "../ui/PageHead";

const SIGNALS = [
  { event: "Escalating sanctions regime", impact: "Tighter AML/CFT screening and correspondent-banking due diligence expected across the EU and US.", level: "high" },
  { event: "Global minimum tax rollout", impact: "New reporting and disclosure obligations for multinational financial groups.", level: "medium" },
  { event: "AI governance legislation", impact: "Model-risk, explainability and audit requirements entering financial supervision.", level: "high" },
  { event: "Cross-border data rules", impact: "Data-localisation vs GDPR tension increases compliance complexity for banks.", level: "medium" },
];

const COUNTRIES = [
  { c: "European Union", aml: "Strict", data: "GDPR", capital: "Basel III", stance: "Proactive" },
  { c: "United States", aml: "Strict", data: "Sectoral", capital: "Basel III", stance: "Enforcement-led" },
  { c: "United Kingdom", aml: "Strict", data: "UK GDPR", capital: "Basel 3.1", stance: "Proactive" },
  { c: "UAE / GCC", aml: "Strengthening", data: "Emerging", capital: "Basel III", stance: "Fast-evolving" },
  { c: "Singapore", aml: "Strict", data: "PDPA", capital: "Basel III", stance: "Innovation-friendly" },
];

export default function MarketIntelligence() {
  return (
    <div className="space-y-6">
      <PageHead title="Market Intelligence" subtitle="How global economic and political events shape financial regulation." />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <h3 className="font-semibold">Regulatory intelligence signals</h3>
          <ul className="mt-4 space-y-3">
            {SIGNALS.map((s, i) => (
              <li key={i} className="rounded-lg border border-silver/10 bg-midnight-950/30 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-white">{s.event}</span>
                  <span className={`chip ${s.level === "high" ? "border-rose-500/30 text-rose-300" : "border-gold/30 text-gold"}`}>
                    {s.level} impact
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-silver-400">{s.impact}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h3 className="font-semibold">Regulatory environment comparison</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[440px] text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wide text-silver-600">
                  {["Jurisdiction", "AML", "Data", "Capital", "Stance"].map((h) => (
                    <th key={h} className="pb-2 text-start font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-silver/10">
                {COUNTRIES.map((r) => (
                  <tr key={r.c}>
                    <td className="py-2.5 font-medium text-white">{r.c}</td>
                    <td className="py-2.5 text-silver-400">{r.aml}</td>
                    <td className="py-2.5 text-silver-400">{r.data}</td>
                    <td className="py-2.5 text-silver-400">{r.capital}</td>
                    <td className="py-2.5 text-azure">{r.stance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
