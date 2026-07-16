// Vercel Serverless Function — GET /api/market → live FX rates.
import { getMarket } from "./_lib/market.js";

export default async function handler(req, res) {
  try {
    const data = await getMarket(process.env.FINNHUB_API_KEY || process.env.MARKET_DATA_API_KEY);
    // Cache at the edge for 10 min to stay well within free-tier limits.
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=1800");
    res.status(200).json(data);
  } catch (err) {
    res.status(200).json({ usdPer: {}, source: "static", error: err?.message || "market fetch failed" });
  }
}
