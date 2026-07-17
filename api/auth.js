// Vercel Serverless Function — POST /api/auth  { action: signup|login|me }
import { authService } from "./_lib/service.js";
import { bearer } from "./_lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const { action, email, password } = req.body || {};
    const { status, body } = await authService({ action, email, password, token: bearer(req) });
    res.status(status).json(body);
  } catch (err) {
    res.status(500).json({ error: err?.message || "Auth failed" });
  }
}
