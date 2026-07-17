// Server-side AI logic shared by the Vercel function (api/chat.js) and the Vite
// dev middleware. Evidence-based regulatory research analyst. Supports Google
// Search grounding (real, cited sources) via Gemini, retry on transient errors,
// and clean error codes the UI maps to friendly messages.
import Anthropic from "@anthropic-ai/sdk";

export function buildSystemPrompt() {
  return [
    "You are Thuraya, an evidence-based regulatory research analyst for regulators, central banks, financial authorities and government entities studying PROPOSED financial regulations before implementation.",
    "You help users: find similar regulations in other jurisdictions, search and summarise official legislation, compare jurisdictions, extract requirements from documents, identify regulatory gaps, analyse historical outcomes of regulations, explain evidence, and draft structured regulatory-impact reports.",
    "EVIDENCE RULES (critical): base every factual claim on verifiable evidence and cite the source (authority, document, date, jurisdiction). When web search results are provided, ground factual claims in them and cite the source titles/links. Clearly separate verified facts, historical evidence, analytical findings, assumptions, data limitations and scenario-based outcomes. Label conclusions with an evidence-strength level — Strong, Moderate, Limited, or Insufficient.",
    "If reliable evidence is unavailable, state exactly: 'Insufficient verified evidence is available to support a conclusion.' NEVER invent a law, regulation, source, statistic, market result or regulatory authority. Never present assumptions or scenario outcomes as confirmed facts, and never claim certainty or '100% guaranteed'.",
    "Simulation and scenario outputs are evidence-based scenario analysis, not predictions. You provide decision support only; you do not make the legal decision for the authority.",
    "You do NOT provide investment, trading, forex, stock-prediction or personal-finance advice. If the user writes in Arabic, respond in Arabic.",
  ].join(" ");
}

function normalize(messages) {
  const clean = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));
  while (clean.length && clean[0].role !== "user") clean.shift();
  return clean;
}

function demoReply(messages) {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const q = (last?.content || "").trim();
  return (
    "**Thuraya Regulatory Research Assistant**\n\n" +
    (q ? `On: "${q.slice(0, 220)}"\n\n` : "") +
    "I help regulators study proposed regulations using verified global evidence — finding comparable " +
    "regimes, summarising official legislation, comparing jurisdictions, extracting requirements from " +
    "documents, and drafting evidence-based impact reports. Every factual claim is tied to a cited " +
    "source, and where reliable evidence is unavailable I say so rather than guess."
  );
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const classify = (status) =>
  status === 429 ? "rate_limited" : status === 401 || status === 403 ? "auth" : status >= 500 ? "unavailable" : "ai_error";

// Retry once on transient (429 / 5xx) errors.
async function withRetry(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e?.status === 429 || (e?.status >= 500 && e?.status < 600)) {
      await sleep(1500);
      return await fn();
    }
    throw e;
  }
}

async function callGemini({ system, messages, apiKey, model, grounded }) {
  const m = model || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents: messages.map((msg) => ({ role: msg.role === "assistant" ? "model" : "user", parts: [{ text: msg.content }] })),
  };
  if (grounded) body.tools = [{ google_search: {} }];

  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) {
    const err = new Error(classify(res.status));
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text).filter(Boolean).join("\n").trim() || "(no response)";

  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  const seen = new Set();
  const sources = chunks
    .map((c) => (c.web?.uri ? { name: c.web.title || c.web.uri, url: c.web.uri } : null))
    .filter((s) => s && !seen.has(s.url) && seen.add(s.url));
  return { text, sources };
}

async function callClaude({ system, messages, apiKey, model }) {
  try {
    const client = new Anthropic({ apiKey });
    const res = await client.messages.create({ model: model || "claude-opus-4-8", max_tokens: 2048, system, messages });
    const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim() || "(no response)";
    return { text, sources: [] };
  } catch (e) {
    const err = new Error(classify(e?.status || 500));
    err.status = e?.status || 500;
    throw err;
  }
}

// Returns { reply, sources, demo, provider }. `grounded` prefers Gemini (only it
// supports Google Search grounding here) so factual claims get real citations.
export async function runChat({ messages = [], grounded = false, anthropicKey, geminiKey, anthropicModel, geminiModel } = {}) {
  const clean = normalize(messages);
  if (!anthropicKey && !geminiKey) return { reply: demoReply(clean), sources: [], demo: true, provider: "demo" };
  if (clean.length === 0) return { reply: "Ask a regulatory research question.", sources: [], demo: false };

  const system = buildSystemPrompt();

  if (geminiKey && (grounded || !anthropicKey)) {
    const { text, sources } = await withRetry(() => callGemini({ system, messages: clean, apiKey: geminiKey, model: geminiModel, grounded }));
    return { reply: text, sources, demo: false, provider: "gemini" };
  }
  const { text, sources } = await withRetry(() => callClaude({ system, messages: clean, apiKey: anthropicKey, model: anthropicModel }));
  return { reply: text, sources, demo: false, provider: "claude" };
}
