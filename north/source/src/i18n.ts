import { useEffect, useState } from "react";
export type Script = "hans" | "hant";
const KEY = "yll-ui-v1";
const subs = new Set<() => void>();
let cur: Script = "hans";
try { if (localStorage.getItem(KEY) === "hant") cur = "hant"; } catch { /* */ }
declare const YLL_S2T: Record<string, string> | undefined;
function convert(s: string): string {
  const m = typeof YLL_S2T !== "undefined" ? YLL_S2T : {};
  let o = "";
  for (const ch of s) o += m[ch] || ch;
  return o;
}
export function script(): Script { return cur; }
export function setScript(s: Script) {
  cur = s;
  try { localStorage.setItem(KEY, s); } catch { /* */ }
  if (typeof document !== "undefined") document.documentElement.lang = s === "hant" ? "zh-Hant" : "zh-Hans";
  subs.forEach((f) => f());
}
export function t(s: string): string { return cur === "hant" ? convert(s) : s; }
export function useT(): (s: string) => string {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return t;
}
export function useScript(): Script {
  const [v, set] = useState(cur);
  useEffect(() => { const f = () => set(cur); subs.add(f); return () => { subs.delete(f); }; }, []);
  return v;
}
