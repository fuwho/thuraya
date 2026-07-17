// Frontend → backend client for the AI (/api/chat).
export async function sendChat({ messages, grounded = false }) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, grounded }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "ai_error");
  return body; // { reply, sources, demo, provider }
}

// Maps a server error code to a friendly i18n key (errors.*).
export const aiErrorKey = (msg) => (["rate_limited", "auth", "unavailable"].includes(msg) ? msg : "generic");
