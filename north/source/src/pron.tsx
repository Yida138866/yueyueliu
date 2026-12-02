import { useMemo, useRef, useState } from "react";
import { useT } from "./i18n";
import { speak } from "./audio";
import { Play, useRate } from "./ui";
import { addContrast, addToneScore, markLetter, useProgress } from "./progress";
import { claimPron } from "./pet";

type Letter = { ch: string; sample: string; zh: string; ex: string; audio: string };
type Tone = { id: string; mark: string; name: string; vi: string; tip: string; ex: [string, string][] };
type Contrast = { id: string; title: string; tip: string; pairs: [string, string][] };
type Pron = {
  letters: Letter[]; digraphs: Letter[]; tones: Tone[];
  toneBases: { human?: boolean; base: string; items: [string, string][] }[];
  contrasts: Contrast[];
  finals: { sample: string; vi: string; zh: string; audio: string }[];
  chart: { onsets: string[]; rimes: string[]; cells: Record<string, string> };
  tips: string[]; recordNote: string;
};
declare const YLL_PRON: Pron;
const P: Pron = typeof YLL_PRON !== "undefined" ? YLL_PRON : { letters: [], digraphs: [], tones: [], toneBases: [], contrasts: [], finals: [], chart: { onsets: [], rimes: [], cells: {} }, tips: [], recordNote: "" };

export function chartAudio(syl: string) { return "c_" + slug(syl); }
export function slug(s: string) {
  const m: Record<string, string> = { "ă":"aw","â":"aa","ê":"ee","ô":"oo","ơ":"ow","ư":"uw","đ":"dd","∅":"0" };
  return [...s.normalize("NFC")].map((ch) => m[ch] || ch).join("");
}
function toneAudio(word: string) { return "tn_" + slug(word); }

export function PronPage({ tab }: { tab?: string }) {
  const T = useT();
  const { rate, bar } = useRate();
  useProgress();
  const k = tab === "tones" || tab === "chart" || tab === "drill" ? tab : "letters";
  return (
    <div>
      <div className="hero">
        <h1>{T("字母与发音")}</h1>
        <p>{T("从 29 个字母、六声和北部声母特点开始。讲解以河内音为准。建议先听、再跟读，必要时用本机录音对比。")}</p>
      </div>
      <div className="row" style={{ marginBottom: 10 }}>
        {([["#/pron","letters","字母"],["#/pron/tones","tones","六声"],["#/pron/chart","chart","音节表"],["#/pron/drill","drill","辨音练习"]] as const).map(([href, id, lab]) =>
          <a key={id} href={href} className={"pill" + (k === id ? " on" : "")} style={{ textDecoration: "none" }}>{T(lab)}</a>)}
        {bar}
      </div>
      {k === "letters" ? <Letters rate={rate} /> : null}
      {k === "tones" ? <Tones rate={rate} /> : null}
      {k === "chart" ? <Chart rate={rate} /> : null}
      {k === "drill" ? <Drills rate={rate} /> : null}
      <MicBox />
      <div className="warn" style={{ marginTop: 12 }}>{P.tips.map((s, i) => <p key={i} style={{ margin: "0 0 6px" }}>{T(s)}</p>)}</div>
    </div>
  );
}

function Letters({ rate }: { rate: number }) {
  const T = useT();
  return (
    <>
      <div className="card">
        <h2>{T("29 个字母")}</h2>
        <p className="muted">{T("ă、â、ê、ô、ơ、ư、đ 都是独立字母，不是在 a、e、o、u、d 上随便加点装饰。")}</p>
        {P.letters.map((lt) => (
          <div key={lt.ch} className="word">
            <Play file={lt.audio} text={lt.sample} label={T("播放例词") + " " + lt.sample} rate={rate} />
            <div style={{ flex: 1 }}>
              <div className="vi" style={{ fontSize: 28 }}>{lt.ch}</div>
              <div>{T(lt.zh)}</div>
              <div className="muted">{T("示范词")} · {lt.sample} ｜ {lt.ex}</div>
            </div>
            <button className="kbtn" onClick={() => { markLetter(lt.ch); claimPron(1); }}>{T("学过")}</button>
          </div>
        ))}
      </div>
      <div className="card">
        <h2>{T("常见声母组合")}</h2>
        {P.digraphs.map((lt) => (
          <div key={lt.ch} className="word">
            <Play file={lt.audio} text={lt.sample} label={T("播放例词") + " " + lt.sample} rate={rate} />
            <div style={{ flex: 1 }}>
              <div className="vi" style={{ fontSize: 24 }}>{lt.ch}</div>
              <div>{T(lt.zh)}</div>
              <div className="muted">{T("示范词")} · {lt.sample} ｜ {lt.ex}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <h2>{T("常见韵尾")}</h2>
        <p className="muted">{T("ă 和 â 不能单独作开音节，后面必须有韵尾。北部清楚区分 -t 与 -c、-n 与 -ng。")}</p>
        {P.finals.map((f) => (
          <div key={f.audio} className="word">
            <Play file={f.audio} text={f.sample} rate={rate} />
            <div><div className="vi" style={{ fontSize: 20 }}>{f.vi} · {f.sample}</div><div className="zh">{T(f.zh)}</div></div>
          </div>
        ))}
      </div>
    </>
  );
}

function Tones({ rate }: { rate: number }) {
  const T = useT();
  const [baseI, setBase] = useState(0);
  const base = P.toneBases[baseI] || P.toneBases[0];
  return (
    <>
      <div className="card">
        <h2>{T("北部六声")}</h2>
        <p className="muted">{T("南部口语里，问声和拐声常常合并；北部仍保留六种读法。拼写始终有六种调号。")}</p>
        <p className="muted">{base.human ? <>{T("真人元音示范")} · <a href="./assets/voice/TONES.txt">{T("录音来源")}</a></> : T("合成例词，用于延伸练习。请先听 a 组真人示范。")}</p>
        <div className="tone-grid">
          {P.tones.map((tn, i) => {
            const w = base?.items[i]?.[0] || "";
            return (
              <div key={tn.id} className="tone-card">
                <div className="muted">{T(tn.name)}</div>
                <div className="vi">{w || tn.mark}</div>
                <Play file={w ? toneAudio(w) : undefined} text={w || tn.name} rate={rate} />
                <div className="muted">{tn.mark}</div>
              </div>
            );
          })}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <span className="muted">{T("换一组练习词")}</span>
          {P.toneBases.map((b, i) => <button key={b.base} className={"pill" + (i === baseI ? " on" : "")} onClick={() => setBase(i)}>{b.base}</button>)}
        </div>
      </div>
      {P.tones.map((tn, i) => (
        <div key={tn.id} className="card">
          <h3>{T(tn.name)} · {tn.vi} · {tn.mark}</h3>
          <p>{T(tn.tip)}</p>
          <div className="row">{tn.ex.map(([w, zh]) => <span key={w} className="row"><Play file={toneAudio(w)} text={w} rate={rate} /><b className="vi" style={{ fontSize: 20 }}>{w}</b> <span className="zh">{T(zh)}</span></span>)}</div>
        </div>
      ))}
    </>
  );
}

function Chart({ rate }: { rate: number }) {
  const T = useT();
  const [cur, setCur] = useState("");
  const { onsets, rimes, cells } = P.chart;
  return (
    <div className="card">
      <h2>{T("互动音节表（北部，国语字）")}</h2>
      <p className="muted">{T("横排是韵母，纵列是声母。空白表示这个组合通常不这么拼。点击格子即可收听平声示范。ă、â 必须带韵尾，因此不出现在开音节表里。")}</p>
      {cur ? <div className="note row" style={{ marginBottom: 8 }}>{T("正在看")}：<span className="vi" style={{ fontSize: 22 }}>{cur}</span> <Play file={chartAudio(cur)} text={cur} rate={rate} /></div> : null}
      <div className="chart">
        <table>
          <thead><tr><th></th>{rimes.map((r) => <th key={r} className="vi">{r}</th>)}</tr></thead>
          <tbody>
            {onsets.map((o) => (
              <tr key={o}>
                <th className="vi">{o === "∅" ? "∅" : o}</th>
                {rimes.map((r) => {
                  const syl = cells[o + "|" + r];
                  if (!syl) return <td key={r} className="empty">—</td>;
                  return <td key={r}><button type="button" className={"sy" + (cur === syl ? " on" : "")} onClick={() => { setCur(syl); speak(chartAudio(syl) + ".mp3", syl, "F", rate); }}>{syl}</button></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Drills({ rate }: { rate: number }) {
  const T = useT();
  return (
    <>
      <ToneQuiz rate={rate} />
      {P.contrasts.map((c) => <ContrastCard key={c.id} c={c} rate={rate} />)}
    </>
  );
}

function ToneQuiz({ rate }: { rate: number }) {
  const T = useT();
  const items = useMemo(() => P.toneBases.filter(b => b.human).flatMap((b) => b.items.map((it, i) => ({ word: it[0], zh: it[1], tone: i, audio: toneAudio(it[0]) }))), []);
  const [q, setQ] = useState(() => items[Math.floor(Math.random() * Math.max(1, items.length))]);
  const [msg, setMsg] = useState("");
  if (!q) return null;
  const names = P.tones.map((t) => t.name);
  const next = () => { setQ(items[Math.floor(Math.random() * items.length)]); setMsg(""); };
  return (
    <div className="card">
      <h2>{T("听音辨调")}</h2>
      <p className="muted">{T("先听，再选择这是哪一个声调。")}</p>
      <div className="row"><Play file={q.audio} text={q.word} rate={rate} /><span className="muted">{T("（答案暂时隐藏）")}</span></div>
      <div className="tone-grid" style={{ marginTop: 8 }}>
        {names.map((n, i) => (
          <button key={n} className="tone-card" onClick={() => {
            const ok = i === q.tone;
            setMsg((ok ? "✓ " : "✗ ") + T(n) + " · " + q.word + " " + T(q.zh));
            if (ok) { addToneScore(1); claimPron(2); }
          }}>{T(n)}</button>
        ))}
      </div>
      {msg ? <div className={msg.startsWith("✓") ? "okmsg" : "badmsg"} style={{ marginTop: 8 }}>{msg}</div> : null}
      <button className="kbtn" style={{ marginTop: 8 }} onClick={next}>{T("下一题")}</button>
    </div>
  );
}

function ContrastCard({ c, rate }: { c: Contrast; rate: number }) {
  const T = useT();
  const [q, setQ] = useState(c.pairs[0]);
  const [msg, setMsg] = useState("");
  const next = () => { setQ(c.pairs[Math.floor(Math.random() * c.pairs.length)]); setMsg(""); };
  return (
    <div className="card">
      <h2>{T(c.title)}</h2>
      <p>{T(c.tip)}</p>
      <div className="row" style={{ margin: "8px 0" }}>{c.pairs.map(([w, zh]) => <span key={w} className="row"><Play file={toneAudio(w)} text={w} rate={rate} /><b className="vi">{w}</b> <span className="zh">{T(zh)}</span></span>)}</div>
      <p className="muted">{T("听一听，选出你听到的词。")}</p>
      <Play file={toneAudio(q[0])} text={q[0]} rate={rate} />
      <div className="row">{c.pairs.map(([w]) => <button key={w} className="pill" onClick={() => {
        const ok = w === q[0];
        setMsg((ok ? "✓ " : "✗ ") + w);
        if (ok) { addContrast(1); claimPron(2); }
      }}>{w}</button>)}</div>
      {msg ? <div className={msg.startsWith("✓") ? "okmsg" : "badmsg"}>{msg}</div> : null}
      <button className="kbtn" onClick={next}>{T("换一个")}</button>
    </div>
  );
}

function MicBox() {
  const T = useT();
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [url, setUrl] = useState<string>("");
  const [on, setOn] = useState(false);
  const start = async () => {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(st);
      chunks.current = [];
      mr.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      mr.onstop = () => {
        st.getTracks().forEach((t) => t.stop());
        if (url) URL.revokeObjectURL(url);
        const u = URL.createObjectURL(new Blob(chunks.current, { type: mr.mimeType || "audio/webm" }));
        setUrl(u);
      };
      rec.current = mr; mr.start(); setOn(true);
    } catch { setOn(false); }
  };
  const stop = () => { rec.current?.stop(); setOn(false); };
  return (
    <div className="card">
      <h2>{T("跟读录音（可选）")}</h2>
      <p className="muted">{T(P.recordNote || "录音只留在这台设备，不会上传。")}</p>
      <div className="row">
        {!on ? <button className="kbtn pri" onClick={start}>{T("开始录音")}</button> : <button className="kbtn" onClick={stop}>{T("停止")}</button>}
        {url ? <audio controls src={url} /> : null}
        {url ? <button className="kbtn" onClick={() => { URL.revokeObjectURL(url); setUrl(""); }}>{T("清除")}</button> : null}
      </div>
    </div>
  );
}
