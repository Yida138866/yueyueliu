import { useMemo, useState } from "react";
import { useT } from "./i18n";
import { Play, VietKeys, norm, useRate } from "./ui";
import { lessonProg, markKnown, markEx, markLessonDone, useProgress } from "./progress";
import { claimExercise, claimPron } from "./pet";

export type Vocab = { vi: string; zh: string; hv?: string; pos?: string; ex?: string; exZh?: string; audio: string };
export type Line = { s: "M" | "F"; name: string; vi: string; zh: string; audio: string };
export type Ex = { type: "match" | "mcq" | "fill" | "order" | "dictation"; q: string; pairs?: [string, string][]; o?: string[]; a?: number | string; words?: string[]; vi?: string; hint?: string; audio?: string };
export type Lesson = {
  id: number; slug: string; title: string; titleVi: string; goal: string;
  vocab: Vocab[]; dialogue: { title: string; scene: string; lines: Line[] };
  grammar: { title: string; body: string; ex: { vi: string; zh: string }[] }[];
  exercises: Ex[];
};
declare const YLL_LESSONS: Lesson[];
export const LESSONS: Lesson[] = typeof YLL_LESSONS !== "undefined" ? YLL_LESSONS : [];

export function LessonsPage({ open, onOpen }: { open?: number; onOpen: (n?: number) => void }) {
  const T = useT();
  useProgress();
  if (open) { const L = LESSONS.find((x) => x.id === open); if (L) return <LessonView L={L} onBack={() => onOpen(undefined)} />; }
  return (
    <div>
      <div className="hero"><h1>{T("情境课程")}</h1><p>{T("从打招呼、点餐问路，到恋爱用语、见家长、酒店入住和办公室闲聊，共")} {LESSONS.length} {T("课。每课都有词汇、对话、语法小记和练习。内容全部原创，讲解以北部口音为准。")}</p></div>
      <div className="lesson-list">
        {LESSONS.map((L) => {
          const p = lessonProg(L.id);
          const pct = Math.round(((p.known.length / Math.max(1, L.vocab.length)) * 0.5 + (p.ex.length / Math.max(1, L.exercises.length)) * 0.5) * 100);
          return (
            <a key={L.id} href={"#/lesson/" + L.id} onClick={(e) => { e.preventDefault(); onOpen(L.id); }}>
              <div className="n">{L.id}</div>
              <div style={{ flex: 1 }}>
                <b>{T(L.title)}</b>
                <div className="vi" style={{ fontSize: 14 }}>{L.titleVi}</div>
                <div className="progress" style={{ marginTop: 6 }}><i style={{ width: (p.done ? 100 : pct) + "%" }} /></div>
              </div>
              <span>{p.done ? "✓" : "›"}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function LessonView({ L, onBack }: { L: Lesson; onBack: () => void }) {
  const T = useT();
  const { rate, bar } = useRate();
  useProgress();
  const p = lessonProg(L.id);
  const [tab, setTab] = useState<"v" | "d" | "g" | "e">("v");
  return (
    <div>
      <div className="row" style={{ marginBottom: 8 }}>
        <button className="kbtn" onClick={onBack}>← {T("课程列表")}</button>
        {bar}
      </div>
      <div className="hero">
        <h1>{L.id}. {T(L.title)}</h1>
        <p className="vi" style={{ fontSize: 18 }}>{L.titleVi}</p>
        <p>{T(L.goal)}</p>
      </div>
      <div className="row" style={{ marginBottom: 10 }}>
        {([["v","词汇"],["d","对话"],["g","语法"],["e","练习"]] as const).map(([k, lab]) =>
          <button key={k} className={"pill" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{T(lab)}</button>)}
      </div>
      {tab === "v" ? <VocabTab L={L} rate={rate} /> : null}
      {tab === "d" ? (
        <div className="card">
          <h2>{T(L.dialogue.title)}</h2>
          <p className="muted">{T(L.dialogue.scene)}</p>
          <div className="dlg">
            {L.dialogue.lines.map((ln, i) => (
              <div key={i} className={"bubble " + ln.s}>
                <div className="row"><b>{ln.name}</b><Play file={ln.audio} text={ln.vi} who={ln.s} rate={rate} /></div>
                <div className="vi" style={{ fontSize: 18 }}>{ln.vi}</div>
                <div className="zh">{T(ln.zh)}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {tab === "g" ? L.grammar.map((g, i) => (
        <div key={i} className="card">
          <h3>{T(g.title)}</h3>
          <p style={{ lineHeight: 1.6 }}>{T(g.body)}</p>
          {g.ex.map((e, j) => <div key={j} className="word"><div><div className="vi" style={{ fontSize: 16 }}>{e.vi}</div><div className="zh">{T(e.zh)}</div></div></div>)}
        </div>
      )) : null}
      {tab === "e" ? <ExTab L={L} rate={rate} /> : null}
      <div className="muted">{T("已学词汇")} {p.known.length}/{L.vocab.length} · {T("完成练习")} {p.ex.length}/{L.exercises.length}</div>
    </div>
  );
}

function VocabTab({ L, rate }: { L: Lesson; rate: number }) {
  const T = useT();
  useProgress();
  const p = lessonProg(L.id);
  return (
    <div className="card">
      {L.vocab.map((v) => {
        const known = p.known.includes(v.vi);
        return (
          <div key={v.vi} className="word">
            <Play file={v.audio} text={v.vi} rate={rate} />
            <div style={{ flex: 1 }}>
              <div className="vi" style={{ fontSize: 20 }}>{v.vi}{v.hv ? <span className="hv">{T("汉越")} {v.hv}</span> : null}</div>
              <div>{T(v.zh)}</div>
              {v.ex ? <div className="muted"><Play file={v.audio + "_ex"} text={v.ex} rate={rate} /> {v.ex} · {T(v.exZh || "")}</div> : null}
            </div>
            <button className={"kbtn" + (known ? " pri" : "")} onClick={() => { markKnown(L.id, v.vi); if (!known) claimPron(1); }}>{known ? "✓" : T("学会了")}</button>
          </div>
        );
      })}
    </div>
  );
}

function shuffle<T>(a: T[]): T[] { return a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]); }

function ExTab({ L, rate }: { L: Lesson; rate: number }) {
  const T = useT();
  useProgress();
  const [i, setI] = useState(0);
  const ex = L.exercises[i];
  const [msg, setMsg] = useState("");
  const done = (ok: boolean) => {
    if (ok) { markEx(L.id, i, true); claimExercise(1); setMsg("✓ " + T("对了！")); }
    else setMsg("✗ " + T("再试一次。"));
    const p = lessonProg(L.id);
    const exDone = new Set(p.ex);
    exDone.add(i);
    if (ok && exDone.size >= L.exercises.length) markLessonDone(L.id);
  };
  return (
    <div className="card">
      <div className="row"><b>{T("练习")} {i + 1}/{L.exercises.length}</b>
        <button className="kbtn" disabled={i === 0} onClick={() => { setI(i - 1); setMsg(""); }}>←</button>
        <button className="kbtn" disabled={i === L.exercises.length - 1} onClick={() => { setI(i + 1); setMsg(""); }}>→</button>
      </div>
      <p style={{ fontWeight: 700 }}>{T(ex.q)}</p>
      {ex.type === "match" && ex.pairs ? <Match pairs={ex.pairs} onDone={done} /> : null}
      {ex.type === "mcq" && ex.o ? <Mcq o={ex.o} a={ex.a as number} onDone={done} /> : null}
      {ex.type === "fill" ? <Fill answer={String(ex.a)} hint={ex.hint} onDone={done} /> : null}
      {ex.type === "order" && ex.words ? <Order words={ex.words} answer={String(ex.a)} onDone={done} /> : null}
      {ex.type === "dictation" && ex.vi ? (
        <div>
          <Play file={ex.audio} text={ex.vi} rate={rate} />
          <Fill answer={String(ex.a || ex.vi)} onDone={done} dictation />
        </div>
      ) : null}
      {msg ? <div className={msg.startsWith("✓") ? "okmsg" : "badmsg"}>{msg}</div> : null}
    </div>
  );
}

function Match({ pairs, onDone }: { pairs: [string, string][]; onDone: (ok: boolean) => void }) {
  const T = useT();
  const right = useMemo(() => shuffle(pairs.map((p) => p[1])), [pairs]);
  const [sel, setSel] = useState<number | null>(null);
  const [map, setMap] = useState<Record<number, string>>({});
  const pickL = (i: number) => setSel(i);
  const pickR = (zh: string) => {
    if (sel === null) return;
    const n = { ...map, [sel]: zh }; setMap(n); setSel(null);
    if (Object.keys(n).length === pairs.length) {
      const ok = pairs.every((p, i) => n[i] === p[1]);
      onDone(ok);
      if (!ok) setTimeout(() => setMap({}), 600);
    }
  };
  return (
    <div className="row" style={{ alignItems: "stretch" }}>
      <div style={{ flex: 1 }}>{pairs.map((p, i) => <button key={i} className={"choice" + (sel === i ? " ok" : "") + (map[i] ? " on" : "")} onClick={() => pickL(i)}>{p[0]}{map[i] ? " → " + T(map[i]) : ""}</button>)}</div>
      <div style={{ flex: 1 }}>{right.map((zh) => <button key={zh} className="choice" onClick={() => pickR(zh)}>{T(zh)}</button>)}</div>
    </div>
  );
}
function Mcq({ o, a, onDone }: { o: string[]; a: number; onDone: (ok: boolean) => void }) {
  const T = useT();
  const [picked, set] = useState<number | null>(null);
  return <div>{o.map((x, i) => {
    let cls = "choice";
    if (picked !== null && i === a) cls += " ok";
    if (picked === i && i !== a) cls += " bad";
    return <button key={i} className={cls} onClick={() => { if (picked !== null) return; set(i); onDone(i === a); }}>{T(x)}</button>;
  })}</div>;
}
function Fill({ answer, hint, onDone, dictation }: { answer: string; hint?: string; onDone: (ok: boolean) => void; dictation?: boolean }) {
  const T = useT();
  const [v, setV] = useState("");
  return (
    <div>
      <input className="fill" value={v} onChange={(e) => setV(e.target.value)} placeholder={dictation ? T("请写出你听到的句子") : T("在这里填写")} />
      <VietKeys value={v} onChange={setV} />
      {hint ? <div className="muted">{T("提示")}：{T(hint)}</div> : null}
      <button className="kbtn pri" style={{ marginTop: 8 }} onClick={() => onDone(norm(v) === norm(answer))}>{T("核对")}</button>
    </div>
  );
}
function Order({ words, answer, onDone }: { words: string[]; answer: string; onDone: (ok: boolean) => void }) {
  const T = useT();
  const bag0 = useMemo(() => shuffle(words), [words]);
  const [bag, setBag] = useState(bag0);
  const [sent, setSent] = useState<string[]>([]);
  const add = (w: string, i: number) => { setSent((s) => [...s, w]); setBag((b) => b.filter((_, j) => j !== i)); };
  const reset = () => { setBag(shuffle(words)); setSent([]); };
  return (
    <div>
      <div className="note" style={{ minHeight: 40 }}>{sent.join(" ") || "…"}</div>
      <div className="order-words">{bag.map((w, i) => <button key={i} className="pill" onClick={() => add(w, i)}>{w}</button>)}</div>
      <div className="row">
        <button className="kbtn" onClick={reset}>{T("重排")}</button>
        <button className="kbtn pri" onClick={() => onDone(norm(sent.join(" ")) === norm(answer))}>{T("核对")}</button>
      </div>
    </div>
  );
}
