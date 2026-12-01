import { useEffect, useRef, useState } from "react";
import { t, useT } from "./i18n";

export const THEMES = [
  { id: "lotus", zh: "莲花", sw: "linear-gradient(135deg,#e86b8c,#3fad8c)", meta: "#ffe4ea" },
  { id: "jade", zh: "青茶", sw: "linear-gradient(135deg,#2fbf93,#3aa6c9)", meta: "#d4f3e4" },
  { id: "lantern", zh: "灯会", sw: "linear-gradient(135deg,#4a2a32,#e8a85a)", meta: "#1a1016" },
  { id: "sea", zh: "海风", sw: "linear-gradient(135deg,#3fa3f5,#22b5b8)", meta: "#d6ebfc" },
  { id: "coffee", zh: "咖啡", sw: "linear-gradient(135deg,#d0925c,#5a9a7a)", meta: "#f3e2cc" },
] as const;
type TId = (typeof THEMES)[number]["id"];
const KEY = "yll-theme-v1";
const LSBG = "yll-theme-bg-v1";
type Cfg = { id: TId; veil: 0 | 1 | 2; bg: boolean };
function load(): Cfg {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); return { id: THEMES.some((t) => t.id === s.id) ? s.id : "lotus", veil: s.veil === 0 || s.veil === 2 ? s.veil : 1, bg: !!s.bg }; } catch { return { id: "lotus", veil: 1, bg: false }; }
}
function save(c: Cfg) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* */ } }
function apply(c: Cfg) {
  const d = document.documentElement;
  d.setAttribute("data-theme", c.id); d.setAttribute("data-veil", String(c.veil)); d.classList.toggle("has-cbg", c.bg);
  const m = document.querySelector('meta[name="theme-color"]'); const th = THEMES.find((x) => x.id === c.id); if (m && th) m.setAttribute("content", th.meta);
}
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => { try { const r = indexedDB.open("yll-theme", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
}
async function idbPut(v: Blob | null): Promise<void> {
  const db = await idb();
  await new Promise<void>((res, rej) => { const tx = db.transaction("kv", "readwrite"); if (v) tx.objectStore("kv").put(v, "bg"); else tx.objectStore("kv").delete("bg"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  db.close();
}
async function idbGet(): Promise<Blob | null> {
  const db = await idb();
  const v = await new Promise<Blob | null>((res, rej) => { const tx = db.transaction("kv", "readonly"); const r = tx.objectStore("kv").get("bg"); r.onsuccess = () => res((r.result as Blob) || null); r.onerror = () => rej(r.error); });
  db.close(); return v;
}
function blobToDataUrl(b: Blob): Promise<string> { return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); }); }
async function shrink(file: File, max: number, q: number): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("decode")); i.src = url; });
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d")!; c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", q));
  } finally { URL.revokeObjectURL(url); }
}
let curUrl = "";
function showBg(src: string | null) {
  const el = document.querySelector("#custom-bg .cbg-img") as HTMLElement | null; if (!el) return;
  if (curUrl.startsWith("blob:")) URL.revokeObjectURL(curUrl);
  curUrl = src || "";
  el.style.backgroundImage = src ? `url("${src}")` : "none";
}
async function restoreBg(): Promise<string | null> {
  try { const b = await idbGet(); if (b) { const u = URL.createObjectURL(b); showBg(u); return u; } } catch { /* */ }
  try { const d = localStorage.getItem(LSBG); if (d) { showBg(d); return d; } } catch { /* */ }
  return null;
}

export function ThemePicker() {
  const T = useT();
  const [cfg, setCfg] = useState<Cfg>(load);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [thumb, setThumb] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const upd = (p: Partial<Cfg>) => setCfg((c) => { const n = { ...c, ...p }; save(n); apply(n); return n; });
  useEffect(() => { apply(cfg); if (cfg.bg) restoreBg().then((u) => { if (u) setThumb(u); else upd({ bg: false }); }); }, []); // eslint-disable-line
  useEffect(() => {
    if (!open) return;
    const h = (e: Event) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  const onFile = async (f: File | undefined) => {
    setMsg("");
    if (!f) return;
    if (!/^image\//.test(f.type)) { setMsg(T("请选择图片文件")); return; }
    setBusy(true);
    try {
      let b = await shrink(f, 1600, 0.8);
      if (b.size > 1_200_000) b = await shrink(f, 1280, 0.72);
      let stored = false;
      try { await idbPut(b); try { localStorage.removeItem(LSBG); } catch { /* */ } stored = true; } catch { /* */ }
      let src: string;
      if (stored) src = URL.createObjectURL(b);
      else {
        if (b.size > 700_000) b = await shrink(f, 1024, 0.65);
        src = await blobToDataUrl(b);
        try { localStorage.setItem(LSBG, src); } catch {
          setMsg("😢 " + T("手机空间不够，存不下这张图。换一张小一点的试试吧。"));
          setBusy(false); return;
        }
      }
      showBg(src); setThumb(src); upd({ bg: true });
      setMsg("✨ " + T("背景换好啦！"));
    } catch { setMsg("😢 " + T("这张图片打不开，换一张试试吧")); }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  const removeBg = async () => {
    try { await idbPut(null); } catch { /* */ }
    try { localStorage.removeItem(LSBG); } catch { /* */ }
    showBg(null); setThumb(null); upd({ bg: false });
    setMsg(T("已移除自定义背景"));
  };
  const cur = THEMES.find((x) => x.id === cfg.id)!;
  return (
    <div ref={wrap} style={{ position: "relative" }}>
      <button type="button" className="tp-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} title={T("更换主题")}>
        <span aria-hidden>🎨</span><span className="tp-dot" aria-hidden style={{ background: cur.sw }} /><span className="tp-lbl">{T("主题")}</span>
      </button>
      {open ? (
        <div className="tp-panel" role="dialog" aria-label={T("主题")}>
          <div className="tp-h"><span>🎨 {T("选择主题")}</span><button type="button" className="tp-chip" onClick={() => setOpen(false)} aria-label="close" style={{ padding: "2px 9px" }}>✕</button></div>
          <div className="tp-grid" role="radiogroup">
            {THEMES.map((th) => (
              <button key={th.id} type="button" role="radio" aria-checked={cfg.id === th.id} className="tp-sw" onClick={() => upd({ id: th.id })}>
                <i style={{ background: th.sw }} /><b lang="zh-Hans">{T(th.zh)}</b>
              </button>
            ))}
          </div>
          <div className="tp-sec">
            <div className="tp-h"><span>🖼️ {T("自定义背景")}</span>{thumb && cfg.bg ? <span className="tp-thumb" style={{ backgroundImage: `url("${thumb}")` }} /> : null}</div>
            <div className="tp-row">
              <label className="tp-chip pri" style={{ opacity: busy ? 0.6 : 1 }}>
                {busy ? "⏳ …" : `📷 ${T("上传图片")}`}
                <input ref={fileRef} type="file" accept="image/*" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }} />
              </label>
              {cfg.bg ? <button type="button" className="tp-chip" onClick={removeBg}>🗑️ {T("移除")}</button> : null}
            </div>
            {cfg.bg ? (
              <div className="tp-row" style={{ marginTop: 8 }}>
                <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{T("柔化")}:</span>
                {([0, 1, 2] as const).map((v) => <button key={v} type="button" className="tp-chip" aria-pressed={cfg.veil === v} onClick={() => upd({ veil: v })}>{T(["无", "轻", "强"][v])}</button>)}
              </div>
            ) : null}
            {msg ? <div className="tp-msg" role="status">{msg}</div> : null}
            <div className="tp-note">🔒 {T("图片只保存在这台设备上，不会上传。")}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
// silence unused import if t is only used via useT
void t;
