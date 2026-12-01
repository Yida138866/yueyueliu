import { useMemo, useRef, useState } from "react";
import { useT } from "./i18n";
import { getPet, levelOf } from "./pet";
import { buddySrc } from "./petart";
import { LESSONS } from "./lesson";
import { lessonDoneCount, progress } from "./progress";
import { listenStats } from "./listen";

const SALT = "yll-card-v1-yueyueliu";
type Data = { n: string; c: string; lv: number; xp: number; st: number; ls: number; lp: number; ln: number; s: number; d: string };
function b64e(s: string) { return btoa(unescape(encodeURIComponent(s))).replace(/=+$/,"").replace(/\+/g,"-").replace(/\//g,"_"); }
function b64d(s: string) { s = s.replace(/-/g,"+").replace(/_/g,"/"); while (s.length % 4) s += "="; return decodeURIComponent(escape(atob(s))); }
function fnv(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
export function makeCode(d: Data): string { const j = JSON.stringify(d); return `YLLC1.${b64e(j)}.${fnv(SALT + j)}`; }
export function parseCodes(txt: string): { ok: boolean; row?: Data; raw: string; bad?: boolean }[] {
  const out: { ok: boolean; row?: Data; raw: string; bad?: boolean }[] = [];
  const re = /YLLC1\.([A-Za-z0-9_-]+)\.([0-9a-z]+)/g; let m: RegExpExecArray | null;
  const seen = new Set<string>();
  while ((m = re.exec(txt))) {
    const raw = m[0];
    if (seen.has(raw)) continue; seen.add(raw);
    try {
      const j = b64d(m[1]);
      const okHash = fnv(SALT + j) === m[2];
      const d = JSON.parse(j) as Data;
      if (!d || typeof d.n !== "string") { out.push({ ok: false, raw, bad: true }); continue; }
      out.push({ ok: okHash, row: d, raw, bad: !okHash });
    } catch { out.push({ ok: false, raw, bad: true }); }
  }
  return out;
}
function snapshot(name: string, klass: string): Data {
  const p = getPet(); const ls = listenStats();
  return { n: name || "同学", c: klass, lv: levelOf(p.xp), xp: p.xp, st: p.stars, ls: lessonDoneCount(), lp: ls.pct, ln: ls.tn, s: p.streak, d: new Date().toISOString().slice(0, 10) };
}

export function StudentCard() {
  const T = useT();
  const [name, setName] = useState("");
  const [klass, setKlass] = useState("");
  const [code, setCode] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const make = () => {
    const d = snapshot(name.trim(), klass.trim());
    const c = makeCode(d);
    setCode(c);
    const cv = canvasRef.current; if (!cv) return;
    const w = 720, h = 420; cv.width = w; cv.height = h;
    const paint = (buddy?: HTMLImageElement) => {
      const x = cv.getContext("2d")!;
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#ffe4ea"); g.addColorStop(1, "#e4f6ef");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = "#8a2048"; x.font = "bold 36px sans-serif"; x.fillText("越来越溜 · 学习卡", 36, 64);
      x.font = "20px sans-serif"; x.fillStyle = "#4a2434";
      const lines = [
        `姓名：${d.n}    班级：${d.c || "（未填）"}`,
        `伙伴等级：${d.lv}    经验：${d.xp}    星星：${d.st}`,
        `完成课程：${d.ls} / ${LESSONS.length}    连续学习：${d.s} 天`,
        `听力答题：${d.ln ? d.lp + "%" : "暂无"}（共 ${d.ln} 题）`,
        `日期：${d.d}`,
      ];
      lines.forEach((t, i) => x.fillText(t, 36, 130 + i * 42));
      if (buddy) {
        x.drawImage(buddy, 530, 90, 160, 160);
      }
      x.font = "12px monospace"; x.fillStyle = "#8a4e62";
      x.fillText(c, 36, 390);
    };
    const img = new Image();
    img.onload = () => paint(img);
    img.onerror = () => paint();
    img.src = buddySrc(getPet().buddyId, "idle", 200);
  };
  const download = () => {
    const cv = canvasRef.current; if (!cv || !code) return;
    const a = document.createElement("a"); a.href = cv.toDataURL("image/png");
    a.download = `yll-card-${(name || "me").replace(/[^\p{L}\p{N}]+/gu, "_")}.png`; a.click();
  };
  return (
    <div className="card">
      <h2>{T("给老师的学习卡")}</h2>
      <p className="muted">{T("可选。生成一张可爱的卡片发给老师或朋友。数据只留在你的设备上，除非你自己分享。")}</p>
      <div className="row" style={{ margin: "8px 0" }}>
        <input className="fill" style={{ flex: 1, minWidth: 120 }} placeholder={T("你的名字")} value={name} onChange={(e) => setName(e.target.value)} />
        <input className="fill" style={{ flex: 1, minWidth: 120 }} placeholder={T("班级（可选）")} value={klass} onChange={(e) => setKlass(e.target.value)} />
      </div>
      <div className="row">
        <button className="kbtn pri" onClick={make}>{T("生成卡片")}</button>
        {code ? <button className="kbtn" onClick={download}>{T("下载图片")}</button> : null}
        {code ? <button className="kbtn" onClick={() => navigator.clipboard.writeText(code)}>{T("复制代码")}</button> : null}
      </div>
      {code ? <div className="note" style={{ marginTop: 10, wordBreak: "break-all", fontFamily: "ui-monospace,monospace", fontSize: 12 }}>{code}</div> : null}
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 480, marginTop: 10, borderRadius: 16, display: code ? "block" : "none" }} />
      <div style={{ marginTop: 8, fontSize: 12 }}><a href="#/teacher">{T("👩‍🏫 老师查看页（一次核对多张卡片）")}</a></div>
    </div>
  );
}

export function TeacherView() {
  const T = useT();
  const [txt, setTxt] = useState("");
  const rows = useMemo(() => parseCodes(txt), [txt]);
  return (
    <section className="card">
      <h2>{T("老师查看页")}</h2>
      <p className="muted">{T("把学生发来的学习卡代码粘贴到下面（以 YLLC1. 开头）。可以一次粘贴多个。被改过的代码会标 ⚠。")}</p>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={5} placeholder="YLLC1.…" style={{ width: "100%", borderRadius: 14, border: "1.5px solid rgba(var(--pr),0.3)", padding: 8, fontSize: 12.5, fontFamily: "ui-monospace, monospace" }} />
      {rows.length ? (
        <div style={{ overflowX: "auto", marginTop: 10 }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13, minWidth: "100%" }}>
            <thead><tr>{["姓名","班级","等级","经验","星星","完成课","听力","连续天数","日期"].map((h) => <th key={h} style={{ textAlign: "left", padding: "6px 8px", borderBottom: "1.5px solid rgba(var(--bd),.8)" }}>{T(h)}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => r.row ? (
                <tr key={i}>
                  <td style={{ padding: "6px 8px" }}>{r.row.n}{r.bad ? " ⚠" : ""}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.c || "—"}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.lv}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.xp}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.st}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.ls}/{LESSONS.length}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.ln ? `${r.row.lp}%` : "—"}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.s}</td>
                  <td style={{ padding: "6px 8px" }}>{r.row.d}</td>
                </tr>
              ) : <tr key={i}><td colSpan={9}>{T("无法识别的代码")} ⚠</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
