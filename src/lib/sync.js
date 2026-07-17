// Syncs the localStorage stores to the signed-in user's server record.
// pullData() hydrates localStorage from the server (on login, before render);
// scheduleSync() debounce-pushes local changes. No-ops when logged out.
import { authHeaders, getToken } from "./authClient";

const KEYS = {
  profile: "thuraya.profile.v1",
  chat: "thuraya.chat.v1",
  treasury: "thuraya.treasury.v1",
  portfolio: "thuraya.portfolio.v1",
  knowledge: "thuraya.knowledge.v1",
};

const readLocal = (key) => {
  try {
    const r = localStorage.getItem(key);
    return r ? JSON.parse(r) : undefined;
  } catch {
    return undefined;
  }
};
const writeLocal = (key, val) => val !== undefined && localStorage.setItem(key, JSON.stringify(val));

// Pull the server copy into localStorage. Call before rendering the app.
export async function pullData() {
  if (!getToken()) return;
  try {
    const res = await fetch("/api/data", { headers: authHeaders() });
    if (!res.ok) return;
    const body = await res.json();
    const data = body?.data || {};
    for (const [domain, key] of Object.entries(KEYS)) {
      if (data[domain] !== undefined) writeLocal(key, data[domain]);
    }
  } catch {
    /* keep whatever is local */
  }
}

// Push all local data to the server.
export async function pushData() {
  if (!getToken()) return;
  const data = {};
  for (const [domain, key] of Object.entries(KEYS)) {
    const v = readLocal(key);
    if (v !== undefined) data[domain] = v;
  }
  try {
    await fetch("/api/data", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ data }),
    });
  } catch {
    /* best-effort */
  }
}

let timer = null;
export function scheduleSync() {
  if (!getToken()) return;
  clearTimeout(timer);
  timer = setTimeout(pushData, 800);
}

// Wipe local app data (on logout) so the next account starts clean.
export function clearLocalData() {
  for (const key of Object.values(KEYS)) localStorage.removeItem(key);
}
