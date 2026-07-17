import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { runChat } from "./api/_lib/chat.js";
import { getMarket } from "./api/_lib/market.js";
import { authService, dataService } from "./api/_lib/service.js";

// Read a JSON request body off a Node http request.
function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

// Serves POST /api/chat during `vite dev`, mirroring the Vercel function so the
// same code path runs locally and in production.
function apiDevPlugin(env) {
  return {
    name: "thuraya-api-dev",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (req, res, next) => {
        if (req.method !== "POST") return next();
        res.setHeader("Content-Type", "application/json");
        try {
          const body = await readJson(req);
          const result = await runChat({
            messages: body.messages,
            profile: body.profile,
            memory: body.memory,
            anthropicKey: env.ANTHROPIC_API_KEY,
            geminiKey: env.GEMINI_API_KEY || env.GOOGLE_API_KEY,
            anthropicModel: env.ANTHROPIC_MODEL,
            geminiModel: env.GEMINI_MODEL,
          });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err?.message || "Chat failed" }));
        }
      });

      server.middlewares.use("/api/market", async (req, res, next) => {
        if (req.method !== "GET") return next();
        res.setHeader("Content-Type", "application/json");
        try {
          const data = await getMarket(env.FINNHUB_API_KEY || env.MARKET_DATA_API_KEY);
          res.end(JSON.stringify(data));
        } catch (err) {
          res.end(JSON.stringify({ usdPer: {}, source: "static", error: err?.message }));
        }
      });

      const token = (req) => (req.headers.authorization || "").replace(/^Bearer /, "") || null;

      server.middlewares.use("/api/auth", async (req, res, next) => {
        if (req.method !== "POST") return next();
        res.setHeader("Content-Type", "application/json");
        try {
          const body = await readJson(req);
          const { status, body: out } = await authService({
            action: body.action,
            email: body.email,
            password: body.password,
            token: token(req),
          });
          res.statusCode = status;
          res.end(JSON.stringify(out));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err?.message || "Auth failed" }));
        }
      });

      server.middlewares.use("/api/data", async (req, res, next) => {
        if (req.method !== "GET" && req.method !== "PUT") return next();
        res.setHeader("Content-Type", "application/json");
        try {
          const body = req.method === "PUT" ? await readJson(req) : {};
          const { status, body: out } = await dataService({
            method: req.method,
            token: token(req),
            data: body.data,
          });
          res.statusCode = status;
          res.end(JSON.stringify(out));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err?.message || "Data operation failed" }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load .env* (no prefix filter) so server-side keys are available to the dev middleware.
  const env = loadEnv(mode, process.cwd(), "");
  // db.js / auth.js read these off process.env — make them available in dev.
  for (const k of ["DATABASE_URL", "JWT_SECRET"]) {
    if (env[k] && !process.env[k]) process.env[k] = env[k];
  }
  return {
    plugins: [react(), apiDevPlugin(env)],
  };
});
