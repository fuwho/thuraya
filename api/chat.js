// Vercel Serverless Function — POST /api/chat
// Runs the same runChat() used by the local dev middleware.
import { runChat } from "./_lib/chat.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const { messages, profile, memory } = req.body || {};
    const result = await runChat({
      messages,
      profile,
      memory,
      anthropicKey: process.env.ANTHROPIC_API_KEY,
      geminiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
      anthropicModel: process.env.ANTHROPIC_MODEL,
      geminiModel: process.env.GEMINI_MODEL,
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err?.message || "Chat failed" });
  }
}
