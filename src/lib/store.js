// Per-browser persistence for the company profile and chat history.
// This is the Phase-1 seam: swap these functions for authenticated API calls
// once the Neon-backed backend and user accounts land — callers won't change.
const PROFILE_KEY = "thuraya.profile.v1";
const CHAT_KEY = "thuraya.chat.v1";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export const EMPTY_PROFILE = {
  name: "",
  type: "bank",
  sector: "",
  baseCurrency: "USD",
  priorities: "",
  notes: "",
};

export function getProfile() {
  return read(PROFILE_KEY, null);
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function getChat() {
  return read(CHAT_KEY, []);
}

export function saveChat(messages) {
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
}

export function clearChat() {
  localStorage.removeItem(CHAT_KEY);
}
