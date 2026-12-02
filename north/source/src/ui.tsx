import { speak, stopSpeak, useSpeaking, useAudioProblem } from "./audio";
import { useT } from "./i18n";
import { useState } from "react";

export function Play({ file, text, who = "F", rate = 1, label, onPlay, disabled }: { file?: string; text: string; who?: "M" | "F"; rate?: number; label?: string; onPlay?: () => boolean | void; disabled?: boolean }) {
  const T = useT();
  const error = useAudioProblem();
  const sp = useSpeaking();
  const on = sp === text;
  return (
    <><button type="button" className="play" disabled={disabled} title={label || text} aria-label={label || T("播放示范音")} onClick={() => {
      if (disabled) return;
      if (on) { stopSpeak(); return; }
      if (onPlay && onPlay() === false) return;
      speak(file ? file + ".mp3" : undefined, text, who, rate);
    }}>{on ? "■" : "▶"}</button>{error === text && <small role="status">{T("音频未能播放，请点击重试。")}</small>}</>
  );
}

const TONES: [string, string][] = [["´","sắc"],["`","huyền"],["̉","hỏi"],["˜","ngã"],["̣","nặng"]];
const LETTERS = ["ă","â","ê","ô","ơ","ư","đ"];
function applyTone(s: string, mark: string): string {
  // apply Vietnamese tone to the last main vowel of the last word
  const M: Record<string, [string,string,string,string,string]> = {
    a:["á","à","ả","ã","ạ"], ă:["ắ","ằ","ẳ","ẵ","ặ"], â:["ấ","ầ","ẩ","ẫ","ậ"],
    e:["é","è","ẻ","ẽ","ẹ"], ê:["ế","ề","ể","ễ","ệ"],
    i:["í","ì","ỉ","ĩ","ị"], o:["ó","ò","ỏ","õ","ọ"], ô:["ố","ồ","ổ","ỗ","ộ"],
    ơ:["ớ","ờ","ở","ỡ","ợ"], u:["ú","ù","ủ","ũ","ụ"], ư:["ứ","ừ","ử","ữ","ự"],
    y:["ý","ỳ","ỷ","ỹ","ỵ"],
  };
  const idx = ["´","`","̉","˜","̣"].indexOf(mark);
  if (idx < 0) return s;
  const chars = [...s];
  for (let i = chars.length - 1; i >= 0; i--) {
    const ch = chars[i];
    const base = Object.keys(M).find((k) => k === ch || M[k].includes(ch));
    if (base) { chars[i] = M[base][idx]; return chars.join(""); }
  }
  return s;
}

export function VietKeys({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const T = useT();
  return (
    <div className="kb" aria-label={T("越南语输入辅助")}>
      {LETTERS.map((ch) => <button type="button" key={ch} onClick={() => onChange(value + ch)}>{ch}</button>)}
      {TONES.map(([m, n]) => <button type="button" key={n} title={n} onClick={() => onChange(applyTone(value, m))}>{m}</button>)}
      <button type="button" onClick={() => onChange(value.slice(0, -1))}>⌫</button>
    </div>
  );
}

export function norm(s: string) {
  return s.normalize("NFC").trim().replace(/\s+/g, " ").replace(/[.?!,;:。？！，、]/g, "").toLowerCase();
}

export function useRate() {
  const [rate, setRate] = useState(1);
  const bar = (
    <span className="row">{[0.75, 1, 1.2].map((r) => <button key={r} type="button" className={"pill" + (rate === r ? " on" : "")} onClick={() => setRate(r)}>{r}x</button>)}</span>
  );
  return { rate, bar };
}
