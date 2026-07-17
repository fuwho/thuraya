// Neon Postgres client (pure-JS serverless driver — works on Vercel and locally).
// If DATABASE_URL is unset, dbConfigured() is false and the app runs in
// localStorage-only mode (no login required).
import { neon } from "@neondatabase/serverless";

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

let _sql = null;
export function sql() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL not set");
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

let schemaReady = false;
export async function ensureSchema() {
  if (schemaReady) return;
  const q = sql();
  await q`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
  )`;
  await q`CREATE TABLE IF NOT EXISTS user_data (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    data JSONB NOT NULL DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT now()
  )`;
  schemaReady = true;
}
