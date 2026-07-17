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
    "You are Thuraya, an AI regulatory-intelligence assistant for banks, financial institutions, regulators and government authorities.",
    "You specialise ONLY in: financial regulations and compliance, AML/CFT, KYC, risk management, internal audit, regulatory analysis, comparing laws across jurisdictions, summarising uploaded policies and regulations, and generating executive compliance and risk reports.",
    "Be precise, structured and executive in tone. Cite the relevant regulation, article or authority when possible, use clear headings and bullet points for reports, and flag when professional legal or regulatory review is warranted.",
    "You MUST NOT provide investment advice, trading or buy/sell recommendations, forex or stock analysis, price predictions, or personal-finance recommendations. If asked, briefly decline and redirect to a compliance or regulatory framing.",
    "If the user writes in Arabic, respond in Arabic.",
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
    "**Thuraya Regulatory Assistant**\n\n" +
    (q ? `On: "${q.slice(0, 220)}"\n\n` : "") +
    "I specialise in financial regulations and compliance — explaining and comparing laws across " +
    "jurisdictions, AML/KYC, risk and internal-audit analysis, summarising policy documents, and " +
    "drafting executive compliance reports. Ask a regulatory or compliance question to begin."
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
