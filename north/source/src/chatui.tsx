import { useEffect, useRef, useState } from "react";
import { useT } from "./i18n";
import { BuddyArt, buddyMeta } from "./petart";
import { usePet } from "./pet";
import { speak, stopSpeak } from "./audio";
import { Play } from "./ui";
import { MODES, SCENES, systemPrompt, streamChat, parseReply, cuteError, hasAi, type ChatMode, type RoleScene } from "./gemini";
import { chatHistory, chatLeft, canSendChat, pushChat, clearChat, turnsForSend, claimChatXp, CHAT_DAILY_CAP, type ChatMsg } from "./chat";


/** Keep the chat sheet inside the visual viewport, lock page scroll, and close on back / Esc. */
function useChatFrame(onClose: () => void, histKey: string) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const popped = useRef(false);
  const close = () => {
    try {
      if (history.state && history.state[histKey]) { history.back(); return; }
    } catch { /* */ }
    onCloseRef.current();
  };
  useEffect(() => {
    popped.current = false;
    try { history.pushState({ ...(history.state && typeof history.state === "object" ? history.state : {}), [histKey]: 1 }, "", location.href); } catch { /* */ }
    const onPop = () => { popped.current = true; onCloseRef.current(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const prev = { overflow: body.style.overflow, position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width, htmlOv: html.style.overflow };
    html.classList.add("yll-chat-lock");
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    const el = rootRef.current;
    const apply = () => {
      if (!el) return;
      const desktop = window.matchMedia && window.matchMedia("(min-width: 720px)").matches;
      const vv = window.visualViewport;
      if (desktop || !vv) {
        el.style.top = "";
        el.style.left = "";
        el.style.width = "";
        el.style.height = "";
        el.style.right = "";
        el.style.bottom = "";
        return;
      }
      el.style.top = `${vv.offsetTop}px`;
      el.style.left = `${vv.offsetLeft}px`;
      el.style.width = `${vv.width}px`;
      el.style.height = `${vv.height}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
    };
    apply();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", apply);
    vv?.addEventListener("scroll", apply);
    window.addEventListener("resize", apply);
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
      vv?.removeEventListener("resize", apply);
      vv?.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      html.classList.remove("yll-chat-lock");
      body.style.overflow = prev.overflow;
      html.style.overflow = prev.htmlOv;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      window.scrollTo(0, scrollY);
      try { if (!popped.current && history.state && history.state[histKey]) history.back(); } catch { /* */ }
    };
  }, [histKey]);
  return { rootRef, close };
}

function chips(mode: ChatMode, scene: RoleScene): string[] {
  if (mode === "role" && scene === "order") return ["Cho mình một tô phở bò.", "Có cà phê sữa đá không?", "Tính tiền giúp mình."];
  if (mode === "role" && scene === "directions") return ["Xin hỏi nhà vệ sinh ở đâu?", "Đi thẳng rồi rẽ trái nhé?", "Cảm ơn bạn nhiều."];
  if (mode === "role" && scene === "shop") return ["Cái này bao nhiêu tiền?", "Hơi đắt, giảm được không?", "Cho mình cái này."];
  if (mode === "role" && scene === "greet") return ["Xin chào, mình tên là Minh.", "Bạn khỏe không?", "Rất vui được gặp bạn."];
  if (mode === "role" && scene === "hotel") return ["Cho mình một phòng đôi.", "Có wifi không ạ?", "Phòng mình ở tầng mấy?"];
  if (mode === "fix") return ["Tôi muốn một phở bò.", "Toi ten la Minh.", "Bạn khỏe không bạn?"];
  if (mode === "grammar") return ["北部的「nghìn」怎么用？", "六声里问声和跌声怎么分？", "「吗」在越南语怎么问？"];
  return ["Xin chào!", "Mình đang học tiếng Việt.", "Bạn nói chậm giúp mình với."];
}

function hasMic(): boolean {
  try { return !!(typeof window !== "undefined" && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); } catch { return false; }
}


function TypingDots({ label }: { label: string }) {
  return (
    <div className="yll-chat-wait" aria-live="polite" aria-label={label} style={{ display: "flex", gap: 5, alignItems: "center", padding: "8px 4px" }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 7, height: 7, borderRadius: 99, background: "var(--accent, #e85a8c)",
          animation: `yll-dot 1s ease-in-out ${i * 0.16}s infinite`,
        }} />
      ))}
      <style>{`@keyframes yll-dot{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-4px);opacity:1}}`}</style>
    </div>
  );
}

export function ChatSheet({ onClose }: { onClose: () => void }) {
  const T = useT();
  const pet = usePet();
  const meta = buddyMeta(pet.buddyId);
  const [mode, setMode] = useState<ChatMode>("free");
  const [scene, setScene] = useState<RoleScene>("order");
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => chatHistory(pet.buddyId));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<"idle" | "think" | "happy">("idle");
  const [err, setErr] = useState("");
  const [left, setLeft] = useState(chatLeft);
  const [listening, setListening] = useState(false);
  const [stream, setStream] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const recRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastUser = useRef("");

  useEffect(() => { setMsgs(chatHistory(pet.buddyId)); }, [pet.buddyId]);
  useEffect(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, stream, busy]);
  useEffect(() => () => { abortRef.current?.abort(); stopSpeak(); try { recRef.current?.stop(); } catch { /* */ } }, []);

  const send = async (text: string, opts?: { reuseUser?: boolean }) => {
    const t = text.trim();
    if (!t || busy) return;
    setErr("");
    setCanRetry(false);
    if (!hasAi()) { setErr(T(cuteError(0, "no-key"))); return; }
    if (!opts?.reuseUser) {
      if (!canSendChat()) { setErr(T("今天已经聊得够多啦，明天再来找我练吧。今天最多 ") + CHAT_DAILY_CAP + T(" 句。")); return; }
      const user: ChatMsg = { role: "user", text: t, at: Date.now(), mode };
      const list = pushChat(pet.buddyId, user);
      setMsgs(list);
      setDraft("");
      setLeft(chatLeft());
    }
    lastUser.current = t;
    setBusy(true);
    setMood("think");
    setStream("");
    const ac = new AbortController();
    abortRef.current = ac;
    const sys = systemPrompt(pet.buddyId, mode, scene, pet.name || meta.name);
    const turns = opts?.reuseUser
      ? turnsForSend(pet.buddyId)
      : [...turnsForSend(pet.buddyId).slice(0, -1), { role: "user" as const, text: t }];
    try {
      const { text: reply } = await streamChat(sys, turns, (all) => setStream(all), ac.signal);
      const clean = (reply || "").trim() || cuteError();
      const bot: ChatMsg = { role: "model", text: clean, at: Date.now(), mode };
      setMsgs(pushChat(pet.buddyId, bot));
      setStream("");
      setMood("happy");
      claimChatXp();
      window.setTimeout(() => setMood("idle"), 2600);
    } catch (e: any) {
      if (e?.message === "abort") { setStream(""); setMood("idle"); }
      else if (e?.message === "safety" || e?.code === 451) {
        const clean = "VI: Mình không tiện nói chủ đề này. Mình giúp bạn luyện tiếng Việt nhé.\nZH: 这个话题我们先不聊，继续练越南语吧。\nFIX: 无\nTIP: 想练点餐、问路，还是打个招呼？";
        setMsgs(pushChat(pet.buddyId, { role: "model", text: clean, at: Date.now(), mode }));
        setStream("");
        setMood("idle");
      } else {
        setErr(T(cuteError(e?.code, e?.message)));
        setMood("idle");
        setStream("");
        setCanRetry(true);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const listen = () => {
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) return;
    try { recRef.current?.stop(); } catch { /* */ }
    const r = new Ctor();
    recRef.current = r;
    r.lang = "vi-VN";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (ev: any) => {
      const said = ev.results?.[0]?.[0]?.transcript || "";
      if (said) setDraft((d) => (d ? d + " " : "") + said);
    };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  };

  const parsedStream = stream ? parseReply(stream) : null;
  const { rootRef, close } = useChatFrame(onClose, "yllChat");

  return (
    <div className="yll-chat" ref={rootRef} role="dialog" aria-modal="true" aria-label={T("和我聊天")}>
      <header className="yll-chat-bar">
        <button type="button" className="yll-chat-back kbtn" onClick={close} aria-label={T("返回")}>← {T("返回")}</button>
        <BuddyArt id={pet.buddyId} size={48} mood={mood} equipped={pet.equipped} title={pet.name || meta.name} />
        <div className="yll-chat-who">
          <b>{pet.name || meta.name}</b>
          <span className="muted">{busy ? T("正在想…") : T("学习伙伴 · 北部越南语")}</span>
        </div>
        <div className="yll-chat-tools">
          <button type="button" className="kbtn" onClick={() => { if (confirm(T("清空和这位伙伴的对话？"))) { clearChat(pet.buddyId); setMsgs([]); setErr(""); } }}>{T("清空")}</button>
          <button type="button" className="kbtn yll-chat-x" onClick={close} aria-label={T("关闭")}>×</button>
        </div>
      </header>

      <div className="yll-chat-modes" role="tablist">
        {MODES.map((m) => (
          <button key={m.id} className={"pill" + (mode === m.id ? " on" : "")} onClick={() => setMode(m.id)}>{T(m.lab)}</button>
        ))}
      </div>
      {mode === "role" ? (
        <div className="yll-chat-modes">
          {SCENES.map((s) => (
            <button key={s.id} className={"pill" + (scene === s.id ? " on" : "")} onClick={() => setScene(s.id)}>{T(s.lab)}</button>
          ))}
        </div>
      ) : null}
      <div className="muted yll-chat-hint">{T((MODES.find((m) => m.id === mode) || MODES[0]).hint)} · {T("今日还可聊")} {left}/{CHAT_DAILY_CAP}</div>

      <div className="yll-chat-log" ref={box}>
        {msgs.length === 0 && !stream ? (
          <div className="yll-chat-empty">
            <BuddyArt id={pet.buddyId} size={88} mood="idle" equipped={pet.equipped} />
            <p>{T("想练一句就发给我。我会用短短的北部越南语回答，并写上中文。说错了也没关系，我会轻轻改。")}</p>
          </div>
        ) : null}
        {msgs.map((m, i) => <Bubble key={m.at + "-" + i} msg={m} />)}
        {stream ? <Bubble msg={{ role: "model", text: stream, at: 0 }} live /> : null}
        {busy && !stream ? <TypingDots label={T("我在想…")} /> : null}
        {err ? (
          <div className="yll-chat-err" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ flex: 1 }}>{err}</span>
            {canRetry ? (
              <button type="button" className="kbtn pri" onClick={() => send(lastUser.current, { reuseUser: true })}>重试 · Thử lại</button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="yll-chat-chips">
        {chips(mode, scene).map((c) => (
          <button key={c} className="pill" disabled={busy} onClick={() => send(c)}>{c}</button>
        ))}
      </div>

      <form className="yll-chat-input" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        {hasMic() ? (
          <button type="button" className={"kbtn" + (listening ? " pri" : "")} title={T("语音输入（越南语）")} onClick={listen} disabled={busy}>🎤</button>
        ) : null}
        <input
          className="fill"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={T("用越南语或中文说一句…")}
          disabled={busy}
          maxLength={500}
          aria-label={T("聊天输入")}
        />
        {busy ? (
          <button type="button" className="kbtn" onClick={() => abortRef.current?.abort()}>{T("停止")}</button>
        ) : (
          <button type="submit" className="kbtn pri" disabled={!draft.trim()}>{T("发送")}</button>
        )}
      </form>
      {parsedStream ? null : null}
    </div>
  );
}


/** Speak the Vietnamese reply, then a Vietnamese follow-up tip if present. Skip Chinese-only tips (wrong voice). */
function spokenChatVi(vi: string, tip?: string): string {
  const a = (vi || "").trim();
  const b = (tip || "").trim();
  if (b && /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/.test(b) && !/^[\u4e00-\u9fff\s「」“”‘’。，、？！：；…—\-·（）()]+$/.test(b)) {
    return a ? a + "\n" + b : b;
  }
  return a;
}

function Bubble({ msg, live }: { msg: ChatMsg; live?: boolean }) {
  const T = useT();
  if (msg.role === "user") {
    return <div className="yll-bub me">{msg.text}</div>;
  }
  const p = parseReply(msg.text);
  const has = !!(p.vi || p.zh);
  const vi = p.vi || (!has ? msg.text : "");
  const showFix = p.fix && p.fix !== "无" && p.fix.toLowerCase() !== "none";
  return (
    <div className={"yll-bub bot" + (live ? " live" : "")}>
      {has || vi ? (
        <>
          {vi ? (
            <div className="row" style={{ alignItems: "flex-start" }}>
              {!live || p.vi ? <Play text={spokenChatVi(p.vi || vi, p.tip)} /> : <span className="play" aria-hidden="true">…</span>}
              <div className="vi" style={{ fontSize: 17 }}>{vi}</div>
            </div>
          ) : <div className="muted">{live ? T("正在写…") : ""}</div>}
          {p.zh ? <div className="zh">{p.zh}</div> : null}
          {showFix ? <div className="yll-fix"><b>{T("轻轻纠正")}</b> {p.fix}</div> : null}
          {p.tip ? <div className="yll-chat-tip vi" style={{ fontSize: 17, marginTop: 6 }}>{p.tip}</div> : null}
        </>
      ) : (
        <div>{msg.text}</div>
      )}
    </div>
  );
}
