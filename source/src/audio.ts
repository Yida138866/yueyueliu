import { useEffect, useState } from "react";
// Play pre-generated MP3 (edge-tts), fall back to browser Vietnamese TTS.
export const AUDIO_BASE = "./audio/";
let au: HTMLAudioElement | null = null;
let tok = 0;
let mp3Broken = false;
const subs = new Set<() => void>();
export let speaking = "";
let muted = false;
export function setAudioMuted(v: boolean) {
  muted = !!v;
  if (muted) stopSpeak();
}
export function isAudioMuted() { return muted; }


export function stopSpeak() {
  tok++;
  speaking = "";
  if (au) { au.onended = null; au.onerror = null; try { au.pause(); au.removeAttribute("src"); au.load(); } catch { /* */ } }
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch { /* */ }
  subs.forEach((f) => f());
}
export function useSpeaking(): string {
  const [s, set] = useState(speaking);
  useEffect(() => { const f = () => set(speaking); subs.add(f); return () => { subs.delete(f); }; }, []);
  return s;
}
function viVoices(): SpeechSynthesisVoice[] {
  try { return (window.speechSynthesis ? window.speechSynthesis.getVoices() : []).filter((v) => /^vi/i.test(v.lang)); } catch { return []; }
}
const MALE = /namminh|minh|male|nam |boy|hoài?\s*nam/i;
function pickVoice(who: "M" | "F"): SpeechSynthesisVoice | undefined {
  const all = viVoices();
  if (!all.length) return;
  const males = all.filter((v) => MALE.test(v.name) || /male/i.test(v.voiceURI));
  const females = all.filter((v) => !males.includes(v));
  return who === "M" ? (males[0] || all[0]) : (females[0] || all[0]);
}
function tts(text: string, who: "M" | "F", rate: number, my: number) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "vi-VN";
  const v = pickVoice(who);
  if (v) u.voice = v;
  u.rate = Math.max(0.6, Math.min(1.2, rate));
  u.pitch = who === "M" ? 0.9 : 1.05;
  u.onend = () => { if (tok === my) { speaking = ""; subs.forEach((f) => f()); } };
  u.onerror = () => { if (tok === my) { speaking = ""; subs.forEach((f) => f()); } };
  window.speechSynthesis.speak(u);
}
export function speak(file: string | undefined, text: string, who: "M" | "F" = "F", rate = 1): void {
  if (muted) { speaking = ""; subs.forEach((f) => f()); return; }
  const my = ++tok;
  speaking = text;
  subs.forEach((f) => f());
  if (au) { try { au.pause(); } catch { /* */ } }
  const tryTts = () => {
    try { if (window.speechSynthesis) { window.speechSynthesis.cancel(); tts(text, who, rate, my); return; } } catch { /* */ }
    speaking = ""; subs.forEach((f) => f());
  };
  if (!file || mp3Broken) { tryTts(); return; }
  if (!au) au = new Audio();
  const a = au;
  a.onended = () => { if (tok === my) { speaking = ""; subs.forEach((f) => f()); } };
  a.onerror = () => { if (tok === my) { mp3Broken = true; tryTts(); } };
  a.playbackRate = rate;
  a.src = AUDIO_BASE + file;
  a.play().catch(() => { if (tok === my) tryTts(); });
}
export function fileOf(id: string): string { return id + ".mp3"; }
