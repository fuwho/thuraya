// Server-side chat logic shared by the Vercel function (api/chat.js) and the
// Vite dev middleware (vite.config.js). Uses the official Anthropic SDK.
// If no API key is present it returns a profile-aware demo reply, so the whole
// flow works locally before any key is added.
import Anthropic from "@anthropic-ai/sdk";

const TYPE_LABEL = {
  bank: "bank",
  government: "government entity",
  corporate: "corporation",
  fund: "investment fund",
};

// Build the per-company system prompt that grounds the agent in this
// organization's profile and the user's live financial memory — the core of
// the "customised AI agent" + "based on your previous..." ideas.
export function buildSystemPrompt() {
  return [
    "You are Thuraya, an evidence-based regulatory research analyst for regulators, central banks, financial authorities and government entities studying PROPOSED financial regulations before implementation.",
    "You help users: find similar regulations in other jurisdictions, search and summarise official legislation, compare jurisdictions, extract requirements from documents, identify regulatory gaps, analyse historical outcomes of regulations, explain evidence, and draft structured regulatory-impact reports.",
    "EVIDENCE RULES (critical): base every factual claim on verifiable evidence and cite the source (authority, document, date, jurisdiction). Clearly separate verified facts, historical evidence, analytical findings, assumptions, data limitations and scenario-based outcomes. Label conclusions with an evidence-strength level — Strong, Moderate, Limited, or Insufficient.",
    "If reliable evidence is unavailable, state exactly: 'Insufficient verified evidence is available to support a conclusion.' NEVER invent a law, regulation, source, statistic, market result or regulatory authority. Never present assumptions or scenario outcomes as confirmed facts, and never claim certainty or '100% guaranteed'.",
    "Simulation and scenario outputs are evidence-based scenario analysis, not predictions. You provide decision support only; you do not make the legal decision for the authority.",
    "You do NOT provide investment, trading, forex, stock-prediction or personal-finance advice. If the user writes in Arabic, respond in Arabic.",
  ].join(" ");
}

// Keep only well-formed user/assistant turns, cap history, and ensure the
// conversation starts with a user message (the Messages API requires it).
function normalize(messages) {
  const clean = (Array.isArray(messages) ? messages : [])
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));
  while (clean.length && clean[0].role !== "user") clean.shift();
  return clean;
}

function demoReply(_profile, _memory, messages) {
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

async function runClaude({ system, messages, apiKey, model }) {
  const client = new Anthropic({ apiKey });
  const res = await client.messages.create({
    model: model || "claude-opus-4-8",
    max_tokens: 2048,
    system,
    messages,
  });
  return (
    res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim() || "(no response)"
  );
}

// Google Gemini via REST — no SDK dependency. Gemini uses roles user/model.
async function runGemini({ system, messages, apiKey, model }) {
  const m = model || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents: messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    })),
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Gemini request failed (${res.status}): ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const text = (data?.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text)
    .filter(Boolean)
    .join("\n")
    .trim();
  return text || "(no response)";
}

// Returns { reply, demo, provider }. Prefers Claude if its key is set, else
// Gemini, else a profile/memory-aware demo reply. Throws on API errors.
export async function runChat({
  messages = [],
  profile = null,
  memory = null,
  anthropicKey,
  geminiKey,
  anthropicModel,
  geminiModel,
} = {}) {
  const clean = normalize(messages);

  if (!anthropicKey && !geminiKey) {
    return { reply: demoReply(profile, memory, clean), demo: true, provider: "demo" };
  }
  if (clean.length === 0) {
    return { reply: "Ask me anything about your organization's finances.", demo: false };
  }

  const system = buildSystemPrompt(profile, memory);

  if (anthropicKey) {
    const reply = await runClaude({ system, messages: clean, apiKey: anthropicKey, model: anthropicModel });
    return { reply, demo: false, provider: "claude" };
  }
  const reply = await runGemini({ system, messages: clean, apiKey: geminiKey, model: geminiModel });
  return { reply, demo: false, provider: "gemini" };
}
