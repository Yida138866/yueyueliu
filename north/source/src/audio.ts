import { useEffect, useState } from "react";

declare global {
  interface Window { northernClip(file: string): Promise<string>; }
}
export const AUDIO_BASE = "./audio-north/";
let audio: HTMLAudioElement | null = null;
let worker: Worker | null = null;
let objectURL = "";
let request = 0;
let muted = false;
export let speaking = "";
let problem = "";
const listeners = new Set<() => void>();
function notify() { listeners.forEach(listener => listener()); }

export function stopSpeak() {
  request++;
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio = null;
  }
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = "";
  worker?.terminate();
  worker = null;
  speaking = "";
  problem = "";
  notify();
}
export function setAudioMuted(value: boolean) { muted = value; if (value) stopSpeak(); }
export function isAudioMuted() { return muted; }
function useAudioValue(get: () => string) {
  const [value, set] = useState(get);
  useEffect(() => {
    const update = () => set(get());
    listeners.add(update);
    update();
    return () => { listeners.delete(update); };
  }, [get]);
  return value;
}
const currentText = () => speaking;
const currentProblem = () => problem;
export function useSpeaking() { return useAudioValue(currentText); }
export function useAudioProblem() { return useAudioValue(currentProblem); }

export function speak(file: string | undefined, text: string, who: "M" | "F" = "F", rate = 1) {
  stopSpeak();
  if (muted || !text.trim()) return;
  const id = request;
  speaking = text;
  notify();
  const fail = () => {
    if (id !== request) return;
    stopSpeak();
    problem = text;
    notify();
  };
  const play = (url: string) => {
    if (id !== request) return;
    audio = new Audio(url);
    audio.playbackRate = rate;
    audio.preservesPitch = true;
    audio.onended = () => { if (id === request) stopSpeak(); };
    audio.onerror = fail;
    audio.play().catch(fail);
  };
  if (file) {
    if (navigator.serviceWorker?.controller?.scriptURL.endsWith("?v=north2")) {
      play(AUDIO_BASE + encodeURIComponent(file));
    } else {
      window.northernClip(file).then(play).catch(fail);
    }
    return;
  }
  try {
    worker = new Worker("./assets/voice/reader.js");
    worker.onerror = fail;
    worker.onmessage = event => {
      if (id !== request) return;
      if (!event.data.wav) { fail(); return; }
      objectURL = URL.createObjectURL(event.data.wav);
      play(objectURL);
    };
    worker.postMessage(text.normalize("NFC"));
  } catch { fail(); }
}
export function fileOf(id: string) { return id + ".mp3"; }
