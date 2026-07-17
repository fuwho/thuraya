// Auth + per-user data services, shared by the Vercel functions and the Vite
// dev middleware. Each returns { status, body } and is transport-agnostic.
import { dbConfigured, ensureSchema, sql } from "./db.js";
import { hashPassword, signToken, userFromToken, verifyPassword } from "./auth.js";

export async function authService({ action, email, password, token }) {
  if (!dbConfigured()) return { status: 200, body: { configured: false } };
  await ensureSchema();
  const q = sql();

  if (action === "me") {
    const u = userFromToken(token);
    if (!u) return { status: 401, body: { error: "Not authenticated" } };
    return { status: 200, body: { configured: true, user: u } };
  }

  const em = String(email || "").trim().toLowerCase();
  const pw = String(password || "");
  if (!em || !pw) return { status: 400, body: { error: "Email and password are required" } };

  if (action === "signup") {
    if (pw.length < 6) return { status: 400, body: { error: "Password must be at least 6 characters" } };
    const existing = await q`SELECT id FROM users WHERE email = ${em}`;
    if (existing.length) return { status: 409, body: { error: "That email is already registered" } };
    const hash = await hashPassword(pw);
    const rows = await q`INSERT INTO users (email, password_hash) VALUES (${em}, ${hash}) RETURNING id, email`;
    const user = { id: rows[0].id, email: rows[0].email };
    await q`INSERT INTO user_data (user_id, data) VALUES (${user.id}, '{}') ON CONFLICT (user_id) DO NOTHING`;
    return { status: 200, body: { configured: true, token: signToken(user), user } };
  }

  if (action === "login") {
    const rows = await q`SELECT id, email, password_hash FROM users WHERE email = ${em}`;
    if (!rows.length) return { status: 401, body: { error: "Invalid email or password" } };
    const ok = await verifyPassword(pw, rows[0].password_hash);
    if (!ok) return { status: 401, body: { error: "Invalid email or password" } };
    const user = { id: rows[0].id, email: rows[0].email };
    return { status: 200, body: { configured: true, token: signToken(user), user } };
  }

  return { status: 400, body: { error: "Unknown action" } };
}

export async function dataService({ method, token, data }) {
  if (!dbConfigured()) return { status: 200, body: { configured: false } };
  const user = userFromToken(token);
  if (!user) return { status: 401, body: { error: "Not authenticated" } };
  await ensureSchema();
  const q = sql();

  if (method === "GET") {
    const rows = await q`SELECT data FROM user_data WHERE user_id = ${user.id}`;
    return { status: 200, body: { configured: true, data: rows[0]?.data || {} } };
  }
  if (method === "PUT") {
    const json = JSON.stringify(data ?? {});
    await q`INSERT INTO user_data (user_id, data, updated_at)
            VALUES (${user.id}, ${json}::jsonb, now())
            ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
    return { status: 200, body: { ok: true } };
  }
  return { status: 405, body: { error: "Method not allowed" } };
}
