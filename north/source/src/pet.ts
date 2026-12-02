import { useEffect, useState } from "react";
import { SHOP, type BuddyId, BUDDIES } from "./petart";
import { setAudioMuted } from "./audio";

const KEY = "yll-pet-v1"; // keep the same key; new fields are added with defaults
const DAILY_XP_CAP = 60;
export type { BuddyId };
export const BUDDY_IDS: BuddyId[] = BUDDIES.map((b) => b.id);
export type Pet = {
  name: string; xp: number; stars: number; hearts: number;
  streak: number; lastDaily: string; lastActive: string;
  owned: string[]; todayXp: number; today: string;
  listenClaim: Record<string, string>;
  buddyId: BuddyId;
  picked: boolean;
  equipped: string[];
  muted: boolean;
  hidden: boolean;
  minimized: boolean;
  lastRoute: string;
};
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function empty(): Pet {
  return { name: "溜溜", xp: 0, stars: 2, hearts: 5, streak: 0, lastDaily: "", lastActive: "", owned: [], todayXp: 0, today: today(), listenClaim: {}, buddyId: "liuliu", picked: false, equipped: [], muted: false, hidden: false, minimized: false, lastRoute: "" };
}
function isBuddyId(s: any): s is BuddyId { return BUDDY_IDS.includes(s); }
function migrate(raw: any): Pet {
  const d = empty();
  if (!raw || typeof raw !== "object") return d;
  const used = !!(raw.xp > 0 || raw.streak > 0 || raw.lastDaily || raw.lastActive || (Array.isArray(raw.owned) && raw.owned.length) || raw.todayXp > 0 || (raw.listenClaim && Object.keys(raw.listenClaim).length) || (raw.name && raw.name !== "溜溜") || raw.picked || raw.buddyId);
  const buddyId = isBuddyId(raw.buddyId) ? raw.buddyId : "liuliu";
  // Existing learners who already had 溜溜 are not forced through the first-visit chooser.
  const picked = raw.picked === true || raw.picked === false ? !!raw.picked : used;
  return {
    ...d,
    ...raw,
    name: typeof raw.name === "string" && raw.name ? raw.name.slice(0, 12) : d.name,
    owned: Array.isArray(raw.owned) ? raw.owned : [],
    listenClaim: raw.listenClaim && typeof raw.listenClaim === "object" ? raw.listenClaim : {},
    buddyId,
    picked,
    equipped: Array.isArray(raw.equipped) ? raw.equipped.filter((id: string) => Array.isArray(raw.owned) && raw.owned.includes(id)) : [],
    muted: !!raw.muted,
    hidden: !!raw.hidden,
    minimized: !!raw.minimized,
    lastRoute: typeof raw.lastRoute === "string" ? raw.lastRoute : "",
  };
}
const subs = new Set<() => void>();
let pet: Pet = empty();
try { pet = migrate(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* */ }
if (pet.today !== today()) { pet.today = today(); pet.todayXp = 0; }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(pet)); } catch { /* */ }
  setAudioMuted(pet.muted);
  subs.forEach((f) => f());
}
setAudioMuted(pet.muted);
export function getPet(): Pet { return pet; }
export function usePet(): Pet {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return pet;
}
export function levelOf(xp: number) { return 1 + Math.floor(xp / 40); }
export function renamePet(n: string) { pet.name = (n || pet.name || "溜溜").slice(0, 12); save(); }
export function awardXp(n: number): number {
  if (pet.today !== today()) { pet.today = today(); pet.todayXp = 0; }
  const left = Math.max(0, DAILY_XP_CAP - pet.todayXp);
  const add = Math.min(left, Math.max(0, n));
  pet.xp += add; pet.todayXp += add; pet.lastActive = today(); save();
  return add;
}
export function awardStars(n: number) { pet.stars = Math.max(0, pet.stars + n); save(); }
export function awardHearts(n: number) { pet.hearts = Math.max(0, Math.min(10, pet.hearts + n)); save(); }
export function canDaily(): boolean { return pet.lastDaily !== today(); }
export function takeDaily(): { stars: number; hearts: number; streak: number } | null {
  if (!canDaily()) return null;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ymd = `${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,"0")}-${String(y.getDate()).padStart(2,"0")}`;
  pet.streak = pet.lastDaily === ymd ? pet.streak + 1 : 1;
  pet.lastDaily = today();
  const stars = 1 + (pet.streak % 7 === 0 ? 2 : 0);
  const hearts = 3;
  pet.stars += stars; pet.hearts = Math.min(10, pet.hearts + hearts);
  awardXp(5);
  save();
  return { stars, hearts, streak: pet.streak };
}
/** Kept for old calls; no longer used in the UI (study buddy is not fed). */
export function feed(): boolean { return false; }
export function buy(id: string): boolean {
  const it = SHOP.find((s) => s.id === id); if (!it) return false;
  if (pet.owned.includes(id)) return false;
  if (pet.stars < it.star) return false;
  pet.stars -= it.star; pet.owned = [...pet.owned, id];
  if (!pet.equipped.includes(id)) pet.equipped = [...pet.equipped, id];
  save(); return true;
}
export function toggleEquip(id: string): boolean {
  if (!pet.owned.includes(id)) return false;
  pet.equipped = pet.equipped.includes(id) ? pet.equipped.filter((x) => x !== id) : [...pet.equipped, id];
  save(); return true;
}
export function pickBuddy(id: BuddyId, defaultName: string, forceName = false) {
  const prevDefault = ["溜溜", "莲莲", "啡啡", "稻稻"].includes(pet.name);
  pet.buddyId = id;
  pet.picked = true;
  if (forceName || prevDefault || !pet.name) pet.name = defaultName.slice(0, 12);
  save();
}
export function setMuted(v: boolean) { pet.muted = v; save(); }
export function setHidden(v: boolean) { pet.hidden = v; if (!v) pet.minimized = false; save(); }
export function setMinimized(v: boolean) { pet.minimized = v; save(); }
export function setLastRoute(hash: string) {
  const h = hash || "#/";
  if (h === "#/teacher") return;
  pet.lastRoute = h;
  try { localStorage.setItem(KEY, JSON.stringify(pet)); } catch { /* */ }
}
export function claimListen(setId: string, score: number, total: number): { xp: number; star: boolean; hearts: number } {
  const xp = awardXp(score * 2);
  const key = setId;
  let star = false, hearts = 0;
  if (score >= Math.min(8, Math.max(3, total - 1)) && pet.listenClaim[key] !== today()) {
    pet.listenClaim[key] = today();
    star = true; hearts = 1;
    pet.stars += 1; pet.hearts = Math.min(10, pet.hearts + 1);
    save();
  }
  return { xp, star, hearts };
}
export function claimExercise(correct: number) { const n = awardXp(correct * 2); if (correct >= 3) cheer("ex"); return n; }
export function claimPron(n = 2) { return awardXp(n); }
export function cheer(kind: string) {
  try { window.dispatchEvent(new CustomEvent("yll-cheer", { detail: kind })); } catch { /* */ }
}
