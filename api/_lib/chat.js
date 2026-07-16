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
export function buildSystemPrompt(profile, memory) {
  const p = profile || {};
  const name = (p.name || "").trim() || "the organization";
  const type = TYPE_LABEL[p.type] || "organization";

  const parts = [
    `You are Thuraya, an AI financial-intelligence agent serving ${name}, a ${type}.`,
  ];
  if (p.sector) parts.push(`Sector: ${p.sector}.`);
  if (p.baseCurrency) parts.push(`Base / reporting currency: ${p.baseCurrency}.`);
  if (p.priorities) parts.push(`Strategic priorities: ${p.priorities}.`);
  if (p.notes) parts.push(`Additional context: ${p.notes}`);

  if (memory && String(memory).trim()) {
    parts.push(
      `What you currently know about this user's finances (their memory — reference it naturally, e.g. "based on your recent...", "given your..."): ${memory}`
    );
  }

  parts.push(
    `Ground every answer in this profile. When relevant, reference it explicitly ` +
      `(e.g. "based on your profile as a ${type}", "given your focus on ` +
      `${p.priorities || "your stated priorities"}"). Be concise and ` +
      `decision-oriented, written for CFOs and executives. Use the base currency ` +
      `for figures unless asked otherwise. You are not a licensed financial ` +
      `advisor: present informational analysis, not personalized investment ` +
      `advice, and flag when professional or regulatory review is warranted. ` +
      `If the user writes in Arabic, respond in Arabic.`
  );
  return parts.join(" ");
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

function demoReply(profile, memory, messages) {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const q = (last?.content || "").slice(0, 240);
  const name = (profile?.name || "").trim() || "your organization";
  const type = TYPE_LABEL[profile?.type] || "organization";
  const focus = profile?.priorities ? ` and your focus on ${profile.priorities}` : "";
  const mem = memory && String(memory).trim() ? `\n\n_Context I'm remembering about you:_ ${memory}` : "";
  return (
    `**Demo mode — no AI key configured.**\n\n` +
    `As Thuraya's agent for **${name}** (${type})${focus}, I'd normally analyze ` +
    `this and answer in detail.\n\n` +
    (q ? `You asked: "${q}"` : "") +
    mem +
    "\n\nTo switch on real AI answers, add an AI key to `.env` (free `GEMINI_API_KEY`, " +
    "or `ANTHROPIC_API_KEY` for Claude) and restart. Everything else is already wired up."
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
