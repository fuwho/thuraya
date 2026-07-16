// Frontend → backend client. Talks to /api/chat (Vite dev middleware locally,
// Vercel serverless function in production).
export async function sendChat({ messages, profile }) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, profile }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return res.json(); // { reply, demo }
}
