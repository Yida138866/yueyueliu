import { useEffect, useMemo, useState } from "react";
import { useT } from "./i18n";
import { Play } from "./ui";
import { BuddyArt, BUDDIES, buddyMeta, type BuddyId } from "./petart";
import { usePet, pickBuddy, canDaily, takeDaily, setMuted, setHidden, setMinimized, levelOf, claimPron } from "./pet";
import { LESSONS, type Vocab } from "./lesson";
import { lessonProg, lessonDoneCount, progress } from "./progress";
import { slug } from "./pron";
import { ChatSheet } from "./chatui";

declare const YLL_PRON: { tones: { id: string; name: string }[]; toneBases: { base: string; items: [string, string][] }[] };

const PHRASES: { vi: string; zh: string; audio?: string }[] = [
  { vi: "Xin chào!", zh: "你好！" },
  { vi: "Cảm ơn bạn.", zh: "谢谢你。" },
  { vi: "Không có gì.", zh: "不客气。" },
  { vi: "Bạn khỏe không?", zh: "你还好吗？" },
  { vi: "Mình khỏe, cảm ơn.", zh: "我很好，谢谢。" },
  { vi: "Hẹn gặp lại.", zh: "再见，下次见。" },
  { vi: "Xin lỗi.", zh: "对不起。" },
  { vi: "Không sao.", zh: "没关系。" },
  { vi: "Bạn tên là gì?", zh: "你叫什么名字？" },
  { vi: "Rất vui được gặp bạn.", zh: "很高兴认识你。" },
  { vi: "Cho mình hỏi đường.", zh: "请问怎么走？" },
  { vi: "Ngon quá!", zh: "太好吃了！" },
  { vi: "Bao nhiêu tiền?", zh: "多少钱？" },
  { vi: "Hơi đắt.", zh: "有点贵。" },
  { vi: "Đi thẳng rồi rẽ trái.", zh: "直走，然后向左转。" },
  { vi: "Bây giờ là mấy giờ?", zh: "现在几点了？" },
  { vi: "Hôm nay mình rảnh.", zh: "今天我有空。" },
  { vi: "Chúc bạn vui vẻ.", zh: "祝你开心。" },
  { vi: "Mình đang học tiếng Việt.", zh: "我正在学越南语。" },
  { vi: "Bạn nói chậm giúp mình với.", zh: "请说慢一点。" },
  { vi: "Mình chưa hiểu.", zh: "我还没听懂。" },
  { vi: "Lặp lại giúp mình nhé.", zh: "请再重复一遍。" },
  { vi: "Trời đẹp quá.", zh: "天气真好。" },
  { vi: "Uống cà phê nhé.", zh: "一起喝咖啡吧。" },
  { vi: "Mình đi đây.", zh: "我先走了。" },
  { vi: "Giữ sức khỏe nhé.", zh: "注意身体。" },
  { vi: "Cố lên!", zh: "加油！" },
  { vi: "Mai gặp lại.", zh: "明天见。" },
  { vi: "Được chứ?", zh: "可以吗？" },
  { vi: "Mình muốn một ly cà phê sữa đá.", zh: "我想要一杯冰奶咖啡。" },
];

function allVocab(): Vocab[] {
  const out: Vocab[] = [];
  for (const L of LESSONS) for (const v of L.vocab) out.push(v);
  return out;
}
function phraseAudio(vi: string): string | undefined {
  const hit = allVocab().find((v) => v.vi.replace(/[.!?]$/, "") === vi.replace(/[.!?]$/, ""));
  return hit?.audio;
}
function todayPhrase() {
  const d = new Date();
  const n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
  const p = PHRASES[n % PHRASES.length];
  return { ...p, audio: p.audio || phraseAudio(p.vi) };
}
function knownVocab(): Vocab[] {
  const all = allVocab();
  const known = new Set<string>();
  for (const L of LESSONS) for (const vi of lessonProg(L.id).known) known.add(vi);
  const learned = all.filter((v) => known.has(v.vi));
  return learned.length ? learned : all;
}
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function nextTask(): { href: string; label: string } {
  if (canDaily()) return { href: "", label: "今天还没打卡，先来点一下吧。" };
  const rec = progress();
  if ((rec.letters || []).length < 8) return { href: "#/pron", label: "接着把字母和声调练熟。" };
  const undone = LESSONS.find((L) => !lessonProg(L.id).done);
  if (undone) return { href: "#/lesson/" + undone.id, label: "继续「" + undone.title + "」。" };
  return { href: "#/listen", label: "去做一套听力，耳朵也要跟上。" };
}

type View = "home" | "phrase" | "review" | "tone" | "search" | "checkin" | "settings" | "switch";

let lastBubbleAt = 0;
const BUBBLE_CD = 180000;

export function BuddyDock() {
  const T = useT();
  const pet = usePet();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("home");
  const [bubble, setBubble] = useState("");
  const [bubbleMood, setBubbleMood] = useState<"happy" | "think">("think");
  const [choosing, setChoosing] = useState(false);
  const [chat, setChat] = useState(false);
  const teacher = typeof location !== "undefined" && (location.search.includes("teacher=1") || (location.hash || "").startsWith("#/teacher"));

  useEffect(() => {
    if (!pet.picked) setChoosing(true);
  }, [pet.picked]);

  useEffect(() => {
    const show = (text: string, mood: "happy" | "think" = "think") => {
      if (pet.hidden || pet.minimized || !pet.picked) return;
      const now = Date.now();
      if (now - lastBubbleAt < BUBBLE_CD) return;
      lastBubbleAt = now;
      setBubbleMood(mood);
      setBubble(text);
      window.setTimeout(() => setBubble((cur) => (cur === text ? "" : cur)), 5000);
    };
    const t = window.setTimeout(() => {
      if (canDaily()) show("今天还没打卡，点我就可以。", "think");
      else if (pet.streak >= 2) show("连着学了 " + pet.streak + " 天，真稳。", "happy");
    }, 1400);
    const onCheer = () => show("这题练得漂亮，继续吧。", "happy");
    window.addEventListener("yll-cheer", onCheer);
    return () => { window.clearTimeout(t); window.removeEventListener("yll-cheer", onCheer); };
  }, [pet.hidden, pet.minimized, pet.picked, pet.streak]);

  if (teacher) return null;

  const meta = buddyMeta(pet.buddyId);
  const openMenu = (v: View = "home") => { setView(v); setOpen(true); setBubble(""); if (pet.minimized) setMinimized(false); };
  const closeMenu = () => { setOpen(false); setView("home"); };
  const go = (hash: string) => { closeMenu(); location.hash = hash; };

  return (
    <>
      {choosing || !pet.picked ? <Chooser required={!pet.picked} onClose={() => setChoosing(false)} /> : null}
      {chat ? <ChatSheet onClose={() => setChat(false)} /> : null}

      {chat ? null : pet.hidden ? (
        <button type="button" className="bb-peek" title={T("显示学习伙伴")} aria-label={T("显示学习伙伴")} onClick={() => setHidden(false)}>伙伴</button>
      ) : (
        <div className={"bb-dock" + (pet.minimized ? " min" : "")}>
          {open ? (
            <div className="bb-menu" role="dialog" aria-label={T("学习伙伴菜单")}>
              {view !== "home" ? (
                <div className="row" style={{ marginBottom: 8 }}>
                  <button className="kbtn" onClick={() => setView("home")}>← {T("返回")}</button>
                </div>
              ) : null}
              {view === "home" ? <MenuHome onGo={go} onView={openMenu} onClose={closeMenu} onChat={() => { closeMenu(); setChat(true); }} /> : null}
              {view === "phrase" ? <PhraseView /> : null}
              {view === "review" ? <ReviewView /> : null}
              {view === "tone" ? <ToneView /> : null}
              {view === "search" ? <SearchView /> : null}
              {view === "checkin" ? <CheckinView /> : null}
              {view === "settings" ? <BuddySettings onClose={closeMenu} /> : null}
              {view === "switch" ? <Chooser required={false} onClose={() => setView("home")} embedded /> : null}
            </div>
          ) : bubble && !pet.minimized ? (
            <button type="button" className="bb-bubble" onClick={() => openMenu(canDaily() ? "checkin" : "home")}>{T(bubble)}</button>
          ) : null}

          <div className="bb-fab-wrap">
            {!pet.minimized ? (
              <button type="button" className="bb-min" title={T("收起")} aria-label={T("收起学习伙伴")} onClick={() => { closeMenu(); setMinimized(true); }}>–</button>
            ) : null}
            <button
              type="button"
              className={"bb-fab" + (pet.minimized ? " min" : "")}
              aria-label={T("打开学习伙伴菜单")}
              aria-expanded={open}
              onClick={() => {
                if (pet.minimized) { setMinimized(false); return; }
                if (open) closeMenu(); else openMenu();
              }}
            >
              <span className="pet-bounce" style={{ display: "block" }}>
                <BuddyArt id={pet.buddyId} size={pet.minimized ? 36 : 60} mood={!open && bubble ? bubbleMood : "idle"} equipped={pet.equipped} title={pet.name || meta.name} />
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function MenuHome({ onGo, onView, onClose, onChat }: { onGo: (h: string) => void; onView: (v: View) => void; onClose: () => void; onChat: () => void }) {
  const T = useT();
  const pet = usePet();
  const meta = buddyMeta(pet.buddyId);
  const task = nextTask();
  const last = pet.lastRoute && pet.lastRoute !== "#/" && pet.lastRoute !== location.hash ? pet.lastRoute : "";
  const lv = levelOf(pet.xp);
  return (
    <div>
      <div className="bb-head">
        <BuddyArt id={pet.buddyId} size={72} equipped={pet.equipped} />
        <div>
          <b>{pet.name || meta.name}</b>
          <div className="muted" style={{ fontSize: 12 }}>{T(meta.line)}</div>
          <div className="muted">Lv.{lv} · ⭐ {pet.stars} · 🔥 {pet.streak}{T("天")}</div>
        </div>
      </div>
      <button className="bb-item pri" onClick={onChat}>
        <span>💬</span><span><b>{T("和我聊天")}</b><i>{T("用越南语练对话，我会轻轻纠正。")}</i></span>
      </button>
      <button className="bb-item" onClick={() => { if (canDaily()) onView("checkin"); else if (task.href) onGo(task.href); else onView("checkin"); }}>
        <span>📌</span><span><b>{T("今日任务")}</b><i>{T(task.label)}</i></span>
      </button>
      {last ? (
        <button className="bb-item" onClick={() => onGo(last)}>
          <span>↩</span><span><b>{T("继续上次学习")}</b><i>{last.replace(/^#\//, "")}</i></span>
        </button>
      ) : null}
      <button className="bb-item" onClick={() => onView("phrase")}><span>💬</span><span><b>{T("每日一句")}</b><i>{T("一句地道短句，点开就能听。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("review")}><span>🔁</span><span><b>{T("快速复习")}</b><i>{T("用已学词汇做一道迷你测验。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("tone")}><span>🎵</span><span><b>{T("声调小测验")}</b><i>{T("听一听，选出北部六声。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("search")}><span>🔎</span><span><b>{T("查词")}</b><i>{T("在本站词汇里快速查找。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("checkin")}><span>🔥</span><span><b>{T("打卡")} · {T("学习连续天数")}</b><i>{canDaily() ? T("今天还没打卡") : T("今天已打卡") + " · " + pet.streak + T("天")}</i></span></button>
      <button className="bb-item" onClick={() => onGo("#/shop")}><span>🎀</span><span><b>{T("换装 / 商店")}</b><i>{T("用星星给伙伴换配饰。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("switch")}><span>🌸</span><span><b>{T("更换学习伙伴")}</b><i>{T("四位吉祥物，随时可换。")}</i></span></button>
      <button className="bb-item" onClick={() => onView("settings")}><span>⚙️</span><span><b>{T("设置")}</b><i>{T("静音、隐藏或收起伙伴。")}</i></span></button>
      <button className="bb-close" onClick={onClose}>{T("收起菜单")}</button>
    </div>
  );
}

function PhraseView() {
  const T = useT();
  const [extra, setExtra] = useState(-1);
  const daily = useMemo(() => todayPhrase(), []);
  const p = extra < 0 ? daily : { ...PHRASES[extra], audio: PHRASES[extra].audio || phraseAudio(PHRASES[extra].vi) };
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("每日一句")}</h3>
      <p className="muted">{T("今天的一句越南语，可以听、可以跟读。")}</p>
      <div className="card" style={{ marginTop: 8 }}>
        <div className="row">
          <Play file={p.audio} text={p.vi} />
          <b className="vi" style={{ fontSize: 22 }}>{p.vi}</b>
        </div>
        <div className="zh" style={{ marginTop: 6 }}>{T(p.zh)}</div>
      </div>
      <button className="kbtn" style={{ marginTop: 8 }} onClick={() => setExtra(Math.floor(Math.random() * PHRASES.length))}>{T("再听一句")}</button>
    </div>
  );
}

function ReviewView() {
  const T = useT();
  const [q, setQ] = useState(() => makeReview());
  const [picked, setPicked] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const [okn, setOkn] = useState(0);
  const done = picked !== null;
  const next = () => { setQ(makeReview()); setPicked(null); };
  if (!q) return <p className="muted">{T("暂时还没有词汇，先去第一课学几个吧。")}</p>;
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("快速复习")}</h3>
      <p className="muted">{T("已学")} {n ? okn + "/" + n : "—"} · {T("看中文选越南语")}</p>
      <div className="card">
        <div className="row"><Play file={q.ans.audio} text={q.ans.vi} /><b>{T(q.ans.zh)}</b></div>
        <div className="order-words">
          {q.opts.map((v, i) => {
            const good = i === q.ai;
            const show = done && (i === picked || good);
            return (
              <button key={v.vi + i} className={"kbtn" + (show && good ? " pri" : "")} disabled={done} onClick={() => {
                setPicked(i); setN((x) => x + 1); if (i === q.ai) { setOkn((x) => x + 1); claimPron(2); }
              }}>{v.vi}</button>
            );
          })}
        </div>
        {done ? <div className={picked === q.ai ? "okmsg" : "badmsg"}>{picked === q.ai ? T("答对了！") : T("正确答案是") + " " + q.ans.vi}</div> : null}
        {done ? <button className="kbtn pri" style={{ marginTop: 8 }} onClick={next}>{T("下一题")}</button> : null}
      </div>
    </div>
  );
}
function makeReview() {
  const bank = knownVocab();
  if (bank.length < 2) return null;
  const ans = bank[Math.floor(Math.random() * bank.length)];
  const opts = shuffle([ans, ...shuffle(bank.filter((v) => v.vi !== ans.vi)).slice(0, 3)]).slice(0, 4);
  return { ans, opts, ai: opts.findIndex((v) => v.vi === ans.vi) };
}

function ToneView() {
  const T = useT();
  const tones = (typeof YLL_PRON !== "undefined" && YLL_PRON.tones) ? YLL_PRON.tones : [];
  const bases = (typeof YLL_PRON !== "undefined" && YLL_PRON.toneBases) ? YLL_PRON.toneBases : [];
  const [q, setQ] = useState(() => makeTone(bases));
  const [picked, setPicked] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const [okn, setOkn] = useState(0);
  const done = picked !== null;
  if (!q || !tones.length) return <p className="muted">{T("声调数据还没加载，请先打开发音页。")}</p>;
  const next = () => { setQ(makeTone(bases)); setPicked(null); };
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("声调小测验")}</h3>
      <p className="muted">{T("听单词，选出它的声调。")} {n ? okn + "/" + n : ""}</p>
      <div className="card">
        <div className="row"><Play file={"tn_" + slug(q.word)} text={q.word} /><b className="vi" style={{ fontSize: 22 }}>{q.word}</b></div>
        <div className="muted">{T(q.zh)}</div>
        <div className="order-words">
          {tones.map((tn, i) => {
            const good = i === q.tone;
            const show = done && (i === picked || good);
            return (
              <button key={tn.id || i} className={"kbtn" + (show && good ? " pri" : "")} disabled={done} onClick={() => {
                setPicked(i); setN((x) => x + 1); if (i === q.tone) { setOkn((x) => x + 1); claimPron(2); }
              }}>{T(tn.name)}</button>
            );
          })}
        </div>
        {done ? <div className={picked === q.tone ? "okmsg" : "badmsg"}>{picked === q.tone ? T("答对了！") : T("再听一遍，对对声调。")}</div> : null}
        {done ? <button className="kbtn pri" style={{ marginTop: 8 }} onClick={next}>{T("下一题")}</button> : null}
      </div>
    </div>
  );
}
function makeTone(bases: { base: string; items: [string, string][] }[]) {
  if (!bases.length) return null;
  const b = bases[Math.floor(Math.random() * bases.length)];
  const i = Math.floor(Math.random() * b.items.length);
  const it = b.items[i];
  return { word: it[0], zh: it[1], tone: i };
}

function SearchView() {
  const T = useT();
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [] as { v: Vocab; lesson: string }[];
    const out: { v: Vocab; lesson: string }[] = [];
    for (const L of LESSONS) {
      for (const v of L.vocab) {
        if (v.vi.toLowerCase().includes(s) || v.zh.includes(q.trim()) || (v.hv && v.hv.toLowerCase().includes(s))) {
          out.push({ v, lesson: L.title });
          if (out.length >= 20) return out;
        }
      }
    }
    return out;
  }, [q]);
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("查词")}</h3>
      <input className="fill" value={q} onChange={(e) => setQ(e.target.value)} placeholder={T("输入中文或越南语")} autoFocus />
      <div style={{ marginTop: 8 }}>
        {!q.trim() ? <p className="muted">{T("在本站课程词汇里查找，不会离开当前页。")}</p> : null}
        {q.trim() && !hits.length ? <p className="muted">{T("没有找到。试试更短的词，或去课程里学新词。")}</p> : null}
        {hits.map((h, i) => (
          <div key={h.v.vi + i} className="card" style={{ padding: 10, marginBottom: 6 }}>
            <div className="row"><Play file={h.v.audio} text={h.v.vi} /><b className="vi">{h.v.vi}</b></div>
            <div>{T(h.v.zh)}{h.v.hv ? <span className="muted"> · {h.v.hv}</span> : null}</div>
            <div className="muted">{T(h.lesson)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CheckinView() {
  const T = useT();
  const pet = usePet();
  const [msg, setMsg] = useState("");
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("学习打卡")}</h3>
      <div className="stats">
        <div className="stat"><b>🔥 {pet.streak}</b><span>{T("连续天数")}</span></div>
        <div className="stat"><b>⭐ {pet.stars}</b><span>{T("星星")}</span></div>
        <div className="stat"><b>{pet.todayXp}/60</b><span>{T("今日经验")}</span></div>
        <div className="stat"><b>{lessonDoneCount()}/{LESSONS.length}</b><span>{T("完成课程")}</span></div>
      </div>
      <button className="kbtn pri" style={{ marginTop: 10 }} disabled={!canDaily()} onClick={() => {
        const r = takeDaily();
        if (r) setMsg(T("打卡成功！连续") + " " + r.streak + " " + T("天") + "，+" + r.stars + " ⭐");
      }}>{canDaily() ? T("今日打卡") : T("今天已打卡")}</button>
      {msg ? <div className="okmsg" style={{ marginTop: 8 }}>{msg}</div> : null}
      <p className="muted" style={{ marginTop: 8 }}>{T("每天进来点一次即可。连续满 7 天会多给星星。学过的进度都还在这台设备上。")}</p>
    </div>
  );
}

function BuddySettings({ onClose }: { onClose: () => void }) {
  const T = useT();
  const pet = usePet();
  return (
    <div>
      <h3 style={{ margin: "0 0 8px" }}>{T("伙伴设置")}</h3>
      <label className="bb-toggle"><input type="checkbox" checked={pet.muted} onChange={(e) => setMuted(e.target.checked)} /> {T("静音（关闭示范发音）")}</label>
      <label className="bb-toggle"><input type="checkbox" checked={pet.hidden} onChange={(e) => { setHidden(e.target.checked); if (e.target.checked) onClose(); }} /> {T("隐藏学习伙伴")}</label>
      <p className="muted">{T("隐藏后，右下角会留下一个小标签，随时可以再请出来。设置页里也可以重新显示。")}</p>
      <button className="kbtn" onClick={() => { setMinimized(true); onClose(); }}>{T("先收起，不隐藏")}</button>
    </div>
  );
}

export function Chooser({ required, onClose, embedded }: { required: boolean; onClose: () => void; embedded?: boolean }) {
  const T = useT();
  const pet = usePet();
  const [sel, setSel] = useState<BuddyId>(pet.buddyId || "liuliu");
  const m = buddyMeta(sel);
  const confirm = () => { pickBuddy(sel, m.name); onClose(); };
  const inner = (
    <div className={embedded ? "" : "bb-chooser-card"}>
      <h2 style={{ margin: "0 0 6px" }}>{T("选一位学习伙伴")}</h2>
      <p className="muted">{T("它会陪你练习发音和课文，不是需要投喂的宠物。随时都可以再换。")}</p>
      <div className="bb-grid">
        {BUDDIES.map((b) => (
          <button key={b.id} type="button" className={"bb-pick" + (sel === b.id ? " on" : "")} onClick={() => setSel(b.id)}>
            <BuddyArt id={b.id} size={120} title={b.name} />
            <b>{T(b.name)}</b>
            <span>{T(b.line)}</span>
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12, justifyContent: "flex-end" }}>
        {!required ? <button className="kbtn" onClick={onClose}>{T("取消")}</button> : null}
        <button className="kbtn pri" onClick={confirm}>{T("就选") + "「" + T(m.name) + "」"}</button>
      </div>
    </div>
  );
  if (embedded) return inner;
  return (
    <div className="bb-chooser" role="dialog" aria-modal="true" aria-label={T("选一位学习伙伴")}>
      {inner}
    </div>
  );
}
