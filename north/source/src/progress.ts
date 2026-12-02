import { useEffect, useState } from "react";
const KEY = "yll-progress-v1";
export type LProg = { known: string[]; ex: number[]; done: boolean };
export type Rec = { lessons: Record<string, LProg>; letters: string[]; tones: number; contrasts: number };
const empty = (): Rec => ({ lessons: {}, letters: [], tones: 0, contrasts: 0 });
const subs = new Set<() => void>();
let rec: Rec = empty();
try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); rec = { ...empty(), ...o, lessons: o.lessons && typeof o.lessons === "object" ? o.lessons : {}, letters: Array.isArray(o.letters) ? o.letters : [] }; } catch { /* */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { /* */ } subs.forEach((f) => f()); }
export function progress(): Rec { return rec; }
export function useProgress(): Rec {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return rec;
}
export function lessonProg(id: number | string): LProg {
  const k = String(id);
  return rec.lessons[k] || { known: [], ex: [], done: false };
}
export function markKnown(lesson: number, vi: string) {
  const k = String(lesson);
  const p = { ...lessonProg(k) };
  if (!p.known.includes(vi)) p.known = [...p.known, vi];
  rec.lessons[k] = p; save();
}
export function markEx(lesson: number, idx: number, ok: boolean) {
  const k = String(lesson);
  const p = { ...lessonProg(k) };
  if (ok && !p.ex.includes(idx)) p.ex = [...p.ex, idx];
  rec.lessons[k] = p; save();
}
export function markLessonDone(lesson: number) {
  const k = String(lesson);
  rec.lessons[k] = { ...lessonProg(k), done: true }; save();
}
export function markLetter(ch: string) {
  if (!rec.letters.includes(ch)) { rec.letters = [...rec.letters, ch]; save(); }
}
export function addToneScore(n = 1) { rec.tones += n; save(); }
export function addContrast(n = 1) { rec.contrasts += n; save(); }
export function lessonDoneCount(): number { return Object.values(rec.lessons).filter((p) => p.done).length; }
