// Password hashing (bcryptjs) + session tokens (JWT) — both pure JS.
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "thuraya-dev-secret-change-in-production";

export const hashPassword = (pw) => bcrypt.hash(pw, 10);
export const verifyPassword = (pw, hash) => bcrypt.compare(pw, hash);

export const signToken = (user) =>
  jwt.sign({ uid: user.id, email: user.email }, SECRET, { expiresIn: "30d" });

export function userFromToken(token) {
  if (!token) return null;
  try {
    const p = jwt.verify(token, SECRET);
    return { id: p.uid, email: p.email };
  } catch {
    return null;
  }
}

// Extract a Bearer token from a Node/Vercel request.
export function bearer(req) {
  const h = req.headers?.authorization || req.headers?.Authorization || "";
  const m = /^Bearer (.+)$/.exec(h);
  return m ? m[1] : null;
}
