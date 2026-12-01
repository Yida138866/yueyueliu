import { awardXp } from "./pet";
import type { BuddyId } from "./petart";
import type { ChatMode } from "./gemini";

export type ChatMsg = { role: "user" | "model"; text: string; at: number; mode?: ChatMode };
type Box = { by: Record<string, ChatMsg[]>; day: string; sent: number; xp: number };
const KEY = "yll-chat-v1";
const MAX_STORE = 50;
const DAILY_CAP = 80;
const XP_CAP = 10;

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function empty(): Box { return { by: {}, day: today(), sent: 0, xp: 0 }; }
function load(): Box {
  let b = empty();
  try { b = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* */ }
  if (!b.by || typeof b.by !== "object") b.by = {};
  if (b.day !== today()) { b.day = today(); b.sent = 0; b.xp = 0; }
  return b;
}
function save(b: Box) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* */ } }

export const CHAT_DAILY_CAP = DAILY_CAP;
export function chatHistory(id: BuddyId | string): ChatMsg[] { return (load().by[id] || []).slice(); }
export function chatLeft(): number { const b = load(); return Math.max(0, DAILY_CAP - b.sent); }
export function canSendChat(): boolean { return chatLeft() > 0; }

export function pushChat(id: BuddyId | string, msg: ChatMsg): ChatMsg[] {
  const b = load();
  const list = [...(b.by[id] || []), msg].slice(-MAX_STORE);
  b.by[id] = list;
  if (msg.role === "user") b.sent = (b.sent || 0) + 1;
  save(b);
  return list;
}
export function clearChat(id: BuddyId | string) {
  const b = load();
  b.by[id] = [];
  save(b);
}
export function turnsForSend(id: BuddyId | string): { role: "user" | "model"; text: string }[] {
  const list = chatHistory(id);
  // last ~12 turns = up to 24 messages
  return list.slice(-24).map((m) => ({ role: m.role, text: m.text }));
}
export function claimChatXp(): number {
  const b = load();
  if ((b.xp || 0) >= XP_CAP) return 0;
  const n = awardXp(1);
  if (n) { b.xp = (b.xp || 0) + 1; save(b); }
  return n;
}
