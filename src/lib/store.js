// Per-browser persistence for the company profile and chat history.
// When signed in, saves also sync to the user's server record (scheduleSync).
import { scheduleSync } from "./sync";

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
  scheduleSync();
}

export function getChat() {
  return read(CHAT_KEY, []);
}

export function saveChat(messages) {
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  scheduleSync();
}

export function clearChat() {
  localStorage.removeItem(CHAT_KEY);
  scheduleSync();
}
