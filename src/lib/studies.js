// Regulatory Impact Study data layer + evidence framework.
// localStorage seam. Seed content is ILLUSTRATIVE and labelled as sample —
// the platform never presents assumptions or sample data as verified fact.

export const uid = () =>
  (crypto?.randomUUID?.() || `id_${Date.now()}_${Math.random().toString(36).slice(2)}`);

// Evidence-strength taxonomy (tone maps to Badge tones).
export const STRENGTH = {
  strong: { tone: "emerald" },
  moderate: { tone: "azure" },
  limited: { tone: "gold" },
  insufficient: { tone: "rose" },
};

// Recommendation outcomes.
export const OUTCOMES = ["suitable", "suitable_mods", "pilot", "more_evidence", "not_suitable"];

const KEY = "thuraya.studies.v1";
const CURRENT = "thuraya.currentStudy.v1";

const S = (name, url, date, jurisdiction, type, strength) => ({ name, url, date, jurisdiction, type, strength, accessed: "2026-07-17" });

function seed() {
  const created = "2026-07-15";
  return [
    {
      id: "study-esg-ksa",
      title: "Mandatory Climate-Risk & ESG Disclosure for Listed Financial Institutions",
      description: "A proposed requirement for listed banks and financial institutions to publish standardised, assured climate-risk and sustainability disclosures aligned with an international baseline (ISSB).",
      objective: "Improve transparency, comparability and systemic oversight of climate-related financial risk.",
      targetMarket: "ksa",
      targetSector: "banking",
      problem: "ESG reporting is currently voluntary and fragmented, limiting comparability for investors and supervisors and obscuring climate-related financial risk.",
      expectedDate: "2027-01-01",
      compareMarkets: ["eu", "uk", "sg", "us"],
      kpis: ["Disclosure completeness", "Cross-firm comparability", "Compliance cost", "Investor confidence", "Greenwashing / enforcement cases"],
      document: "draft-esg-disclosure-v0.3.pdf",
      createdBy: "R. Al-Farsi (Policy Unit)",
      createdAt: created,
      status: "review",
      progress: 82,
      methodologyVersion: "Thuraya RIA methodology v1.0",

      comparableMarkets: [
        { code: "eu", relevance: 88, rationale: "Large, mature capital market with a mandatory, assured sustainability-reporting regime (CSRD) — the most directly comparable model, though a larger and more diversified issuer base.", factors: { structure: "Diversified", maturity: "High", legal: "Civil/EU law", size: "Very large" } },
        { code: "sg", relevance: 84, rationale: "Regional financial hub with a phased mandatory climate-disclosure approach and comparable supervisory sophistication; institutional and market structure closer to the target market.", factors: { structure: "Hub", maturity: "High", legal: "Common law", size: "Medium" } },
        { code: "uk", relevance: 79, rationale: "Early mandatory TCFD-aligned regime with published outcomes and enforcement history; useful for phasing and assurance lessons.", factors: { structure: "Diversified", maturity: "High", legal: "Common law", size: "Large" } },
        { code: "us", relevance: 52, rationale: "Attempted a mandatory climate-disclosure rule that was legally challenged and paused — an important counter-example on legal and political feasibility, but a different legal and market structure.", factors: { structure: "Diversified", maturity: "High", legal: "Common law", size: "Very large" } },
      ],

      readiness: {
        dimensions: [
          { key: "legal", score: 62, status: "medium", note: "Existing CMA disclosure rules provide a base but no assured climate-reporting mandate; primary-law amendment likely required." },
          { key: "infra", score: 58, status: "medium", note: "Exchange and reporting infrastructure exists; a structured ESG taxonomy and filing schema are not yet in place." },
          { key: "data", score: 45, status: "high", note: "Emissions and scenario data availability is limited, especially Scope 3 — a material data gap." },
          { key: "supervisory", score: 60, status: "medium", note: "Supervisory capacity is adequate for phased rollout but assurance-market capacity is immature." },
          { key: "institutional", score: 66, status: "low", note: "Larger listed banks already report voluntarily; smaller institutions face a steeper burden." },
        ],
        conflicts: ["Potential overlap with existing CMA periodic-disclosure obligations", "Alignment needed with national data-protection rules for third-party data"],
        requiredChanges: ["Primary-law or CMA-rule amendment to mandate assured reporting", "Adopt an ISSB-aligned disclosure taxonomy", "Build or license an assurance framework"],
      },

      simulation: {
        scope: "listed_fis", implPeriod: 24, penaltyLevel: "moderate", reportingFreq: "annual",
        sizeThreshold: "large_first", exemptions: "smaller_phased", deadline: "2027-01-01", enforcement: "phased",
      },

      risks: [
        { id: "r1", category: "legal", likelihood: "medium", impact: "high", strength: "moderate",
          description: "Mandating assured disclosure without primary-law backing risks legal challenge, as seen with the paused US SEC climate rule.",
          stakeholders: ["Regulator", "Listed issuers"], mitigation: "Secure explicit statutory authority before mandating; run a consultation period.",
          sources: [S("US SEC — The Enhancement and Standardization of Climate-Related Disclosures", "https://www.sec.gov/rules/final/2024", "2024-03", "us", "Regulatory rule (paused)", "strong")] },
        { id: "r2", category: "compliance", likelihood: "high", impact: "medium", strength: "strong",
          description: "Scope-3 emissions data is frequently unavailable or low-quality in early adopters, undermining comparability.",
          stakeholders: ["Issuers", "Investors"], mitigation: "Phase Scope-3 obligations; permit 'comply-or-explain' initially.",
          sources: [S("EU CSRD implementation review", "https://finance.ec.europa.eu", "2026-05", "eu", "Regulatory impact assessment", "strong")] },
        { id: "r3", category: "operational", likelihood: "high", impact: "medium", strength: "moderate",
          description: "Smaller listed institutions face disproportionate reporting-system and assurance costs.",
          stakeholders: ["Smaller issuers"], mitigation: "Thresholds and phased timelines for smaller firms; shared reporting utilities.",
          sources: [S("UK FCA — TCFD-aligned disclosure outcomes review", "https://www.fca.org.uk", "2025-11", "uk", "Post-implementation review", "moderate")] },
        { id: "r4", category: "unintended", likelihood: "medium", impact: "medium", strength: "limited",
          description: "Mandatory disclosure without assurance can incentivise 'box-ticking' and greenwashing rather than genuine risk management.",
          stakeholders: ["Investors", "Public"], mitigation: "Require third-party assurance and enforce against misleading disclosures.",
          sources: [S("IOSCO report on greenwashing", "https://www.iosco.org", "2025-09", "global", "International body report", "moderate")] },
        { id: "r5", category: "systemic", likelihood: "low", impact: "high", strength: "insufficient",
          description: "Whether standardised disclosure materially reduces system-wide climate risk exposure is not yet established by outcome evidence.",
          stakeholders: ["System"], mitigation: "Treat as a monitoring hypothesis; define outcome KPIs and review at 24 months.",
          sources: [] },
      ],

      recommendation: {
        outcome: "pilot", strength: "moderate",
        reasons: [
          "Comparable mandatory regimes (EU, UK, Singapore) show improved comparability and risk visibility, but at high early compliance cost and with material data gaps.",
          "The paused US rule demonstrates legal-feasibility risk when statutory backing is weak.",
          "Local data availability (especially Scope 3) and assurance-market capacity are not yet ready for a full mandate.",
        ],
        modifications: ["Adopt an ISSB-aligned baseline", "Phase Scope-3 with comply-or-explain", "Thresholds exempting the smallest issuers initially"],
        safeguards: ["Explicit statutory authority", "Mandatory third-party assurance", "Anti-greenwashing enforcement"],
        pilotScope: "12-month pilot with the largest listed banks (top ~10 by assets) before a market-wide mandate.",
        roadmap: ["Q1 2027 — consultation & legal basis", "Q3 2027 — pilot with large banks", "2028 — evaluate & phase-in remaining issuers"],
        monitoring: ["Disclosure completeness %", "Assurance coverage", "Investor-confidence survey", "Greenwashing enforcement cases"],
        reviewPeriod: "24 months",
        limitations: ["Outcome evidence on systemic-risk reduction is insufficient", "Local Scope-3 data is sparse", "Sample sources are illustrative for this demonstration study"],
      },

      audit: [
        { at: created + " 09:12", actor: "R. Al-Farsi", action: "Study created", detail: "Inputs captured; methodology v1.0" },
        { at: created + " 10:40", actor: "System", action: "Comparable markets identified", detail: "EU, Singapore, UK, US ranked by relevance" },
        { at: "2026-07-16 14:05", actor: "R. Al-Farsi", action: "Assumptions entered", detail: "Scope-3 phased; large-firm pilot" },
        { at: "2026-07-16 16:22", actor: "System", action: "Risk analysis generated", detail: "5 risks classified with evidence strength" },
        { at: "2026-07-17 08:30", actor: "M. Chen", action: "Submitted for review", detail: "Status → review" },
      ],
    },
  ];
}

// Global regulatory precedents library (evidence-cited, illustrative).
export const PRECEDENTS = [
  { id: "eu-csrd", name: "Corporate Sustainability Reporting Directive (CSRD)", authority: "European Commission", jur: "eu", category: "esg", implemented: "2024-01", status: "amended",
    objective: "Mandatory, assured sustainability reporting for large companies and listed firms.",
    before: "Fragmented voluntary reporting under NFRD.", after: "Improved comparability; high compliance cost; phased scope reductions for SMEs.",
    benefits: ["Comparable, assured disclosures", "Stronger investor information"], negatives: ["High compliance cost", "SME burden → phased delays"], complianceCost: "high", outcome: "amended",
    sources: [S("EU CSRD — Official Journal", "https://eur-lex.europa.eu", "2024-01", "eu", "Directive / official gazette", "strong"), S("EC — CSRD simplification (Omnibus)", "https://finance.ec.europa.eu", "2026-02", "eu", "Amendment proposal", "strong")] },
  { id: "uk-tcfd", name: "TCFD-aligned Climate Disclosures / SDR", authority: "FCA", jur: "uk", category: "esg", implemented: "2022-01", status: "in_force",
    objective: "Mandatory climate-related financial disclosures for listed and regulated firms.",
    before: "Voluntary TCFD adoption.", after: "Improved climate-risk visibility; moderate cost; anti-greenwashing enforcement introduced.",
    benefits: ["Risk visibility", "Investor trust"], negatives: ["Data-quality gaps", "Some greenwashing"], complianceCost: "medium", outcome: "in_force",
    sources: [S("FCA PS21/24 — Climate-related disclosures", "https://www.fca.org.uk", "2021-12", "uk", "Policy statement", "strong")] },
  { id: "sg-mas-climate", name: "MAS Guidelines on Environmental Risk Management", authority: "MAS", jur: "sg", category: "esg", implemented: "2023-06", status: "in_force",
    objective: "Phased mandatory environmental-risk and disclosure expectations for FIs.",
    before: "Voluntary; hub-led best practice.", after: "High readiness and industry support; phased and proportionate.",
    benefits: ["Proportionate phasing", "Industry buy-in"], negatives: ["Assurance capacity ramp-up"], complianceCost: "medium", outcome: "in_force",
    sources: [S("MAS — Environmental Risk Management Guidelines", "https://www.mas.gov.sg", "2023-06", "sg", "Supervisory guideline", "strong")] },
  { id: "us-sec-climate", name: "SEC Climate-Related Disclosure Rule", authority: "US SEC", jur: "us", category: "esg", implemented: "2024-03", status: "suspended",
    objective: "Mandatory climate disclosures for listed companies.",
    before: "Voluntary / sectoral.", after: "Legally challenged and stayed; enforcement paused — a legal-feasibility counter-example.",
    benefits: ["Standardisation intent"], negatives: ["Litigation", "Rule stayed / paused"], complianceCost: "high", outcome: "suspended",
    sources: [S("US SEC — Climate Disclosure Final Rule (stayed)", "https://www.sec.gov", "2024-03", "us", "Rule (stayed)", "strong")] },
  { id: "eu-mica", name: "Markets in Crypto-Assets (MiCA)", authority: "ESMA / EBA", jur: "eu", category: "crypto", implemented: "2024-12", status: "in_force",
    objective: "Harmonised authorisation and conduct rules for crypto-asset services and stablecoins.",
    before: "Fragmented national regimes.", after: "Single market authorisation; reserve and disclosure requirements.",
    benefits: ["Passporting", "Reserve safeguards"], negatives: ["Compliance ramp-up"], complianceCost: "medium", outcome: "in_force",
    sources: [S("EU MiCA Regulation", "https://eur-lex.europa.eu", "2023-06", "eu", "Regulation", "strong")] },
  { id: "global-basel-iii", name: "Basel III capital framework", authority: "BCBS", jur: "global", category: "capital", implemented: "2013-01", status: "amended",
    objective: "Strengthen bank capital and liquidity after the 2008 crisis.",
    before: "Basel II; thin capital buffers.", after: "Higher resilience; long phase-in; national variation and later 'endgame' revisions.",
    benefits: ["Systemic resilience"], negatives: ["Long implementation", "Calibration debates"], complianceCost: "high", outcome: "amended",
    sources: [S("BCBS — Basel III framework", "https://www.bis.org", "2011-12", "global", "International standard", "strong")] },
];

function read(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } }

export function getStudies() {
  const raw = read(KEY, null);
  if (raw) return raw;
  const fresh = seed();
  saveStudies(fresh);
  return fresh;
}
export function saveStudies(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

export function getCurrentId() {
  const id = read(CURRENT, null);
  if (id) return id;
  const first = getStudies()[0]?.id || null;
  if (first) setCurrentId(first);
  return first;
}
export function setCurrentId(id) { localStorage.setItem(CURRENT, JSON.stringify(id)); }
export function getCurrentStudy() { return getStudies().find((s) => s.id === getCurrentId()) || null; }

export function createStudy(input) {
  const list = getStudies();
  const study = {
    id: uid(),
    ...input,
    createdBy: input.createdBy || "You",
    createdAt: new Date().toISOString().slice(0, 10),
    status: "draft",
    progress: 12,
    methodologyVersion: "Thuraya RIA methodology v1.0",
    comparableMarkets: [],
    readiness: { dimensions: [], conflicts: [], requiredChanges: [] },
    simulation: { scope: "listed_fis", implPeriod: 24, penaltyLevel: "moderate", reportingFreq: "annual", sizeThreshold: "large_first", exemptions: "smaller_phased", deadline: input.expectedDate || "", enforcement: "phased" },
    risks: [],
    recommendation: null,
    audit: [{ at: new Date().toISOString().slice(0, 16).replace("T", " "), actor: input.createdBy || "You", action: "Study created", detail: "Inputs captured; analysis pending evidence gathering" }],
  };
  saveStudies([study, ...list]);
  setCurrentId(study.id);
  return study;
}

export function resetStudies() {
  const fresh = seed();
  saveStudies(fresh);
  setCurrentId(fresh[0].id);
  return fresh;
}
