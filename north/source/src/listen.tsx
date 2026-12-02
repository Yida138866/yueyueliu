import { useEffect, useMemo, useState } from "react";
import { useT } from "./i18n";
import { Play, useRate } from "./ui";
import { claimListen } from "./pet";

export type Seg = { s: "M" | "F"; vi: string; zh: string; audio: string };
export type LQ = { zh: string; o: string[]; a: number };
export type Item = { p: 1 | 2 | 3; segs: Seg[]; qs: LQ[] };
export type LSet = { id: string; l: number; n: number; t: string; items: Item[] };

declare const YLL_LISTEN: LSet[];
export const LSETS: LSet[] = typeof YLL_LISTEN !== "undefined" ? YLL_LISTEN : [];

const KEY = "yll-listen-v1";
type Best = { s: number; n: number; d: string; m: string };
type Rec = { b: Record<string, Best>; tc: number; tn: number; mode: "p" | "e"; rate: number };
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
function load(): Rec {
  const d: Rec = { b: {}, tc: 0, tn: 0, mode: "p", rate: 1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; return { ...d, ...o, b: o.b && typeof o.b === "object" ? o.b : {}, mode: o.mode === "e" ? "e" : "p" }; } catch { return d; }
}
function save(r: Rec) { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* */ } }
export function listenStats(): { sets: number; pct: number; tn: number } { const r = load(); return { sets: Object.keys(r.b).length, pct: r.tn ? Math.round((r.tc / r.tn) * 100) : 0, tn: r.tn }; }

export function ListenPage({ openId, onOpen, lesson, onLesson }: { openId?: string; onOpen: (id?: string) => void; lesson: string; onLesson: (s: string) => void }) {
  const T = useT();
  const rec0 = load();
  const [mode, setMode] = useState<"p" | "e">(rec0.mode);
  const [les, setLes] = useState(lesson);
  const list = useMemo(() => LSETS.filter((s) => !les || String(s.l) === les), [les]);
  const set = LSETS.find((s) => s.id === openId);
  if (set) return <Run set={set} mode={mode} onBack={() => onOpen(undefined)} />;
  return (
    <div>
      <div className="hero"><h1>{T("听力练习")}</h1><p>{T("每课 3 套原创练习。练习模式可反复听；考试模式每段限听 2 次，做完再看文本。音频是越南语，题目用中文作答。")}</p></div>
      <div className="card">
        <div className="row">
          <span className="muted">{T("模式")}</span>
          <button className={"pill" + (mode === "p" ? " on" : "")} onClick={() => { setMode("p"); save({ ...load(), mode: "p" }); }}>{T("练习")}</button>
          <button className={"pill" + (mode === "e" ? " on" : "")} onClick={() => { setMode("e"); save({ ...load(), mode: "e" }); }}>{T("考试")}</button>
          <select value={les} onChange={(e) => { setLes(e.target.value); onLesson(e.target.value); }} style={{ marginLeft: "auto", borderRadius: 999, padding: "6px 10px", border: "1.5px solid rgba(var(--pr),.28)", background: "var(--sf-c)" }}>
            <option value="">{T("全部课程")}</option>
            {Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={String(i + 1)}>{T("第") + (i + 1) + T("课")}</option>)}
          </select>
        </div>
      </div>
      <div className="lesson-list">
        {list.map((s) => {
          const b = load().b[s.id];
          return (
            <a key={s.id} href={"#/listen/" + s.id} onClick={(e) => { e.preventDefault(); onOpen(s.id); }}>
              <div className="n">{s.l}.{s.n}</div>
              <div style={{ flex: 1 }}>
                <b>{T(s.t)}</b>
                <div className="muted">{T("第") + s.l + T("课") + " · " + T("4 题")}{b ? ` · ${T("最佳")} ${b.s}/${b.n}` : ""}</div>
              </div>
              <span>›</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function Run({ set, mode, onBack }: { set: LSet; mode: "p" | "e"; onBack: () => void }) {
  const T = useT();
  const { rate, bar } = useRate();
  const qs = set.items.flatMap((it, i) => it.qs.map((q, k) => ({ it, i, q, k })));
  const [ans, setAns] = useState<(number | null)[]>(qs.map(() => null));
  const [done, setDone] = useState(false);
  const [plays, setPlays] = useState<Record<number, number>>({});
  const [showTr, setShowTr] = useState<Record<number, boolean>>({});
  const [result, setResult] = useState<{ s: number; n: number; best?: boolean; xp: number; star: boolean; hearts: number } | null>(null);

  const submit = () => {
    if (ans.some((a) => a === null)) return;
    let s = 0;
    ans.forEach((a, i) => { if (a === qs[i].q.a) s++; });
    const n = qs.length;
    const rec = load();
    rec.tc += s; rec.tn += n;
    const prev = rec.b[set.id];
    const best = !prev || s > prev.s;
    rec.b[set.id] = { s: Math.max(s, prev?.s || 0), n, d: day(), m: mode };
    save(rec);
    const rw = claimListen(set.id, s, n);
    setResult({ s, n, best, ...rw });
    setDone(true);
  };

  return (
    <div>
      <div className="row" style={{ marginBottom: 8 }}>
        <button className="kbtn" onClick={onBack}>← {T("返回")}</button>
        <b>{T(set.t)}</b>
        <span className="muted">{mode === "e" ? T("考试模式") : T("练习模式")}</span>
        {bar}
      </div>
      {set.items.map((it, i) => {
        const used = plays[i] || 0;
        const limit = mode === "e" ? 2 : 99;
        const canPlay = used < limit && !done;
        return (
          <div key={i} className="card">
            <div className="row" style={{ marginBottom: 8 }}>
              <b>{it.p === 1 ? T("听一句话") : T("听一段对话")}</b>
              {it.segs.map((g, k) => (
                <Play key={k} file={g.audio} text={g.vi} who={g.s} rate={rate} label={T("播放")} disabled={mode === "e" && !done && used >= limit}
                  onPlay={() => { if (mode !== "e" || done) return; setPlays((p) => ({ ...p, [i]: (p[i] || 0) + (k === 0 ? 1 : 0) })); }} />
              ))}
              {mode === "e" && !done ? <span className="muted">{T("已听")} {Math.min(used, limit)}/{limit}</span> : null}
              {mode === "p" || done ? <button className="kbtn" onClick={() => setShowTr((o) => ({ ...o, [i]: !o[i] }))}>{showTr[i] || done ? T("文本") : T("看文本")}</button> : null}
            </div>
            {(showTr[i] || done) ? (
              <div className="note" style={{ marginBottom: 8 }}>
                {it.segs.map((g, k) => <div key={k}><span className="vi" style={{ fontSize: 16 }}>{g.vi}</span> <span className="zh"> {g.zh}</span></div>)}
              </div>
            ) : null}
            {it.qs.map((q, k) => {
              const qi = qs.findIndex((x) => x.i === i && x.k === k);
              const picked = ans[qi];
              const show = done;
              return (
                <div key={k} style={{ marginTop: 8 }}>
                  <div style={{ fontWeight: 700 }}>{T(q.zh)}</div>
                  {q.o.map((opt, oi) => {
                    let cls = "choice";
                    if (show && oi === q.a) cls += " ok";
                    else if (show && picked === oi && oi !== q.a) cls += " bad";
                    return <button key={oi} className={cls} disabled={done} onClick={() => setAns((a) => { const n = a.slice(); n[qi] = oi; return n; })}>{T(opt)}{picked === oi && !show ? " ✓" : ""}</button>;
                  })}
                </div>
              );
            })}
            {mode === "e" && !done ? (
              <div style={{ display: "none" }} />
            ) : null}
          </div>
        );
      })}
      {/* count plays: intercept by wrapping is hard; increment when Play clicked — add a small helper */}
      {!done ? <button className="kbtn pri" disabled={ans.some((a) => a === null)} onClick={submit}>{T("提交答案")}</button> : null}
      {result ? (
        <div className="card" style={{ background: "var(--hero)" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--head)" }}>{result.s === result.n ? "🏆" : result.s >= 3 ? "🌟" : "💪"} {T("得分")}：{result.s}/{result.n}{result.best ? " · " + T("新纪录") : ""}</div>
          <div className="muted">{T("经验")} +{result.xp}{result.star ? " · ⭐ +1" : ""}{result.hearts ? " · ❤️ +" + result.hearts : ""}</div>
          <div className="muted">{result.s >= 3 ? T("听得不错！错题可以打开文本，再用 0.75 倍速听一遍。") : T("先看文本，再放慢速度听错题。")}</div>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="kbtn pri" onClick={() => { setAns(qs.map(() => null)); setDone(false); setResult(null); setPlays({}); setShowTr({}); }}>{T("重做")}</button>
            <button className="kbtn" onClick={onBack}>{T("选别的套题")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// increment exam play counts by exporting a click wrapper — enhance Play usage
export function ListenPlayCounter() { return null; }
