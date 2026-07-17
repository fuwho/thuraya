// Vercel Serverless Function — GET/PUT /api/data (the signed-in user's data blob)
import { dataService } from "./_lib/service.js";
import { bearer } from "./_lib/auth.js";

export default async function handler(req, res) {
  try {
    const { status, body } = await dataService({
      method: req.method,
      token: bearer(req),
      data: req.body?.data,
    });
    res.status(status).json(body);
  } catch (err) {
    res.status(500).json({ error: err?.message || "Data operation failed" });
  }
}
