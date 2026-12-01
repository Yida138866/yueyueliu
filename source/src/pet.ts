import { useEffect, useState } from "react";
import { SHOP } from "./petart";

const KEY = "yll-pet-v1";
const DAILY_XP_CAP = 60;
export type Pet = {
  name: string; xp: number; stars: number; hearts: number;
  streak: number; lastDaily: string; lastActive: string;
  owned: string[]; todayXp: number; today: string;
  listenClaim: Record<string, string>; // setId -> date
};
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function empty(): Pet { return { name: "溜溜", xp: 0, stars: 2, hearts: 5, streak: 0, lastDaily: "", lastActive: "", owned: [], todayXp: 0, today: today(), listenClaim: {} }; }
const subs = new Set<() => void>();
let pet: Pet = empty();
try {
  const o = JSON.parse(localStorage.getItem(KEY) || "{}");
  pet = { ...empty(), ...o, owned: Array.isArray(o.owned) ? o.owned : [], listenClaim: o.listenClaim || {} };
} catch { /* */ }
if (pet.today !== today()) { pet.today = today(); pet.todayXp = 0; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(pet)); } catch { /* */ } subs.forEach((f) => f()); }
export function getPet(): Pet { return pet; }
export function usePet(): Pet {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return pet;
}
export function levelOf(xp: number) { return 1 + Math.floor(xp / 40); }
export function renamePet(n: string) { pet.name = (n || "溜溜").slice(0, 12); save(); }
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
export function feed(): boolean {
  if (pet.hearts <= 0) return false;
  pet.hearts -= 1; awardXp(1); save(); return true;
}
export function buy(id: string): boolean {
  const it = SHOP.find((s) => s.id === id); if (!it) return false;
  if (pet.owned.includes(id)) return false;
  if (pet.stars < it.star) return false;
  pet.stars -= it.star; pet.owned = [...pet.owned, id]; save(); return true;
}
/** Once per set per day: high score reward. */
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
export function claimExercise(correct: number) { return awardXp(correct * 2); }
export function claimPron(n = 2) { return awardXp(n); }
