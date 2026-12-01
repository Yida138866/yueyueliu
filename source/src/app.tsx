import { useEffect, useState } from "react";
import { t, useT, setScript, useScript } from "./i18n";
import { ThemePicker } from "./theme";
import { PronPage } from "./pron";
import { LessonsPage, LESSONS } from "./lesson";
import { ListenPage, LSETS } from "./listen";
import { BuddyArt, Wardrobe, SHOP, buddyMeta } from "./petart";
import { usePet, takeDaily, canDaily, buy, toggleEquip, renamePet, levelOf, awardXp, setLastRoute, setMuted, setHidden } from "./pet";
import { StudentCard, TeacherView } from "./card";
import { useProgress, lessonDoneCount, progress } from "./progress";
import { listenStats } from "./listen";
import { getAccess } from "./access";
import { stopSpeak } from "./audio";
import { BuddyDock } from "./buddy";

type Route = { name: string; id?: string; tab?: string; n?: number };

function parse(): Route {
  const h = (location.hash || "#/").replace(/^#/, "");
  const q = new URLSearchParams(location.search);
  if (q.get("teacher") === "1") return { name: "teacher" };
  const p = h.split("/").filter(Boolean);
  if (!p.length) return { name: "home" };
  if (p[0] === "pron") return { name: "pron", tab: p[1] };
  if (p[0] === "lessons") return { name: "lessons" };
  if (p[0] === "lesson") return { name: "lessons", n: Number(p[1]) || undefined };
  if (p[0] === "listen") return { name: "listen", id: p[1] };
  if (p[0] === "pet") return { name: "pet" };
  if (p[0] === "shop") return { name: "shop" };
  if (p[0] === "card") return { name: "card" };
  if (p[0] === "teacher") return { name: "teacher" };
  if (p[0] === "settings") return { name: "settings" };
  return { name: "home" };
}

function go(hash: string) { stopSpeak(); location.hash = hash; }

export function App() {
  const T = useT();
  const [rt, setRt] = useState<Route>(parse);
  useEffect(() => {
    const f = () => { stopSpeak(); setLastRoute(location.hash || "#/"); setRt(parse()); window.scrollTo(0, 0); };
    setLastRoute(location.hash || "#/");
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  const tab = rt.name === "home" ? "home" : rt.name === "pron" ? "pron" : rt.name === "lessons" ? "lessons" : rt.name === "listen" ? "listen" : (rt.name === "pet" || rt.name === "shop" || rt.name === "card") ? "pet" : "home";
  return (
    <div className="wrap">
      <header className="langbar topbar">
        <a className="brand" href="#/" onClick={(e) => { e.preventDefault(); go("#/"); }}>
          <span className="logo">溜</span>
          <span>{T("越来越溜")}</span>
        </a>
        <div className="top-actions">
          <ThemePicker />
          <ScriptToggle />
        </div>
      </header>
      {rt.name === "home" ? <Home /> : null}
      {rt.name === "pron" ? <PronPage tab={rt.tab} /> : null}
      {rt.name === "lessons" ? <LessonsPage open={rt.n} onOpen={(n) => go(n ? "#/lesson/" + n : "#/lessons")} /> : null}
      {rt.name === "listen" ? <ListenPage openId={rt.id} onOpen={(id) => go(id ? "#/listen/" + id : "#/listen")} lesson="" onLesson={(s) => go(s ? "#/listen" : "#/listen")} /> : null}
      {rt.name === "pet" ? <PetPage /> : null}
      {rt.name === "shop" ? <ShopPage /> : null}
      {rt.name === "card" ? <StudentCard /> : null}
      {rt.name === "teacher" ? <TeacherView /> : null}
      {rt.name === "settings" ? <Settings /> : null}
      <nav className="tabbar" aria-label={T("主导航")}>
        <a className={tab === "home" ? "on" : ""} href="#/"><span className="ic">🏠</span>{T("首页")}</a>
        <a className={tab === "pron" ? "on" : ""} href="#/pron"><span className="ic">🔤</span>{T("发音")}</a>
        <a className={tab === "lessons" ? "on" : ""} href="#/lessons"><span className="ic">📘</span>{T("课程")}</a>
        <a className={tab === "listen" ? "on" : ""} href="#/listen"><span className="ic">🎧</span>{T("听力")}</a>
        <a className={tab === "pet" ? "on" : ""} href="#/pet"><span className="ic">🌸</span>{T("伙伴")}</a>
      </nav>
      <BuddyDock />
    </div>
  );
}

function ScriptToggle() {
  const sc = useScript();
  const T = useT();
  return (
    <button className="kbtn" onClick={() => setScript(sc === "hans" ? "hant" : "hans")} title={T("简繁切换")}>
      {sc === "hans" ? "繁體" : "简体"}
    </button>
  );
}

function Home() {
  const T = useT();
  const pet = usePet();
  useProgress();
  const ls = listenStats();
  const done = lessonDoneCount();
  return (
    <div>
      <section className="hero">
        <h1>{T("越来越溜")}</h1>
        <p>{T("华语朋友的越南语自学站。默认北部（河内）口音，从字母和六声开始，用生活情境慢慢把话说出口。目前全部内容免费开放。")}</p>
        <div className="row">
          <a className="kbtn pri" href="#/pron" style={{ textDecoration: "none" }}>{T("先学字母和声调")}</a>
          <a className="kbtn" href="#/lessons" style={{ textDecoration: "none" }}>{T("从第一课开始")}</a>
        </div>
      </section>
      <div className="stats">
        <div className="stat"><b>{done}/{LESSONS.length}</b><span>{T("完成课程")}</span></div>
        <div className="stat"><b>{ls.tn ? ls.pct + "%" : "—"}</b><span>{T("听力正确率")}</span></div>
        <div className="stat"><b>Lv.{levelOf(pet.xp)}</b><span>{T(pet.name)}</span></div>
        <div className="stat"><b>⭐ {pet.stars}</b><span>{T("星星")}</span></div>
      </div>
      <div className="navgrid" style={{ marginTop: 14 }}>
        <a className="navcard" href="#/pron"><b>{T("字母与六声")}</b><span>{T("29 个字母、声母组合、北部六声和音节表。")}</span></a>
        <a className="navcard" href="#/lessons"><b>{T("情境课程")}</b><span>{T("从打招呼到办公室闲聊，含对话、语法和练习。")}</span></a>
        <a className="navcard" href="#/listen"><b>{T("听力套题")}</b><span>{T("每课 3 套，练习或考试模式，做完可看中文对照文本。")}</span></a>
        <a className="navcard" href="#/pet"><b>{T("学习伙伴")}</b><span>{T("右下角的伙伴会陪你练习。做练习得经验和星星，星星可以换配饰。")}</span></a>
        <a className="navcard" href="#/card"><b>{T("学习卡")}</b><span>{T("生成一张卡片发给老师，老师可在查看页一次核对。")}</span></a>
        <a className="navcard" href="#/settings"><b>{T("设置")}</b><span>{T("主题、简繁、伙伴显示，以及以后可能开放的会员说明。")}</span></a>
      </div>
      <div className="warn" style={{ marginTop: 16 }}>
        {T("示范音频使用微软越南语音色 Hoài My（女）和 Nam Minh（男）。官方没有标明南北口音；它们是目前边路 TTS 仅有的两个 vi-VN 神经音色，听感大致偏北，但未必完全等于地道河内音。课文规则仍以北部为准，之后可用母语者录音替换。")}
      </div>
      <p className="footer-note">{T("内容为原创教材，供个人学习使用。越南语与中文仍欢迎母语者帮助审读。进度保存在这台设备上。")}</p>
    </div>
  );
}

function PetPage() {
  const T = useT();
  const pet = usePet();
  const [name, setName] = useStateName(pet.name);
  const lv = levelOf(pet.xp);
  const need = 40;
  const into = pet.xp % need;
  const meta = buddyMeta(pet.buddyId);
  return (
    <div>
      <div className="hero">
        <h1>{T(pet.name || meta.name)}</h1>
        <p>{T(meta.line)} {T("完成练习、听力和每日打卡可以升级；星星用来给伙伴换装，不是用来投喂的。")}</p>
      </div>
      <Wardrobe buddyId={pet.buddyId} owned={pet.owned} equipped={pet.equipped} />
      <div className="card">
        <div className="stats">
          <div className="stat"><b>Lv.{lv}</b><span>{T("等级")}</span></div>
          <div className="stat"><b>{pet.xp}</b><span>{T("经验")}</span></div>
          <div className="stat"><b>⭐ {pet.stars}</b><span>{T("星星")}</span></div>
          <div className="stat"><b>🔥 {pet.streak}</b><span>{T("连续天数")}</span></div>
        </div>
        <div className="progress" style={{ margin: "10px 0" }}><i style={{ width: (into / need * 100) + "%" }} /></div>
        <div className="muted">{T("距离下一级还差")} {need - into} XP · {T("今日经验")} {pet.todayXp}/60</div>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="kbtn pri" disabled={!canDaily()} onClick={() => takeDaily()}>{canDaily() ? T("每日打卡") : T("今天已打卡")}</button>
          <a className="kbtn" href="#/shop" style={{ textDecoration: "none" }}>{T("去换装")}</a>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <input className="fill" style={{ flex: 1 }} value={name} onChange={(e) => setName(e.target.value)} placeholder={T("给伙伴起个名字")} />
          <button className="kbtn" onClick={() => renamePet(name)}>{T("改名")}</button>
        </div>
      </div>
      <div className="row">
        <a className="kbtn" href="#/card" style={{ textDecoration: "none" }}>{T("生成学习卡")}</a>
      </div>
    </div>
  );
}
function useStateName(n: string) { const [v, s] = useState(n); return [v, s] as const; }

function ShopPage() {
  const T = useT();
  const pet = usePet();
  const [msg, setMsg] = useState("");
  return (
    <div>
      <div className="hero"><h1>{T("换装商店")}</h1><p>{T("用练习和打卡得到的星星，给学习伙伴兑换配饰和服装。当前全部可兑换，不需要付费。")}</p></div>
      <div className="muted" style={{ marginBottom: 8 }}>⭐ {pet.stars} · <a href="#/pet">{T("回伙伴页")}</a></div>
      <div style={{ display: "flex", justifyContent: "center", margin: "8px 0 14px" }}>
        <BuddyArt id={pet.buddyId} size={140} equipped={pet.equipped} />
      </div>
      <div className="shop-grid">
        {SHOP.map((it) => {
          const owned = pet.owned.includes(it.id);
          const on = (pet.equipped || []).includes(it.id);
          return (
            <div key={it.id} className="shop-item">
              <div style={{ fontSize: 36 }}>{it.emoji}</div>
              <b>{T(it.name)}</b>
              <div className="muted">⭐ {it.star} · {T(it.hint)}</div>
              {!owned ? (
                <button className="kbtn pri" disabled={pet.stars < it.star} onClick={() => { const ok = buy(it.id); setMsg(ok ? T("换好啦，已经给伙伴戴上。") : T("星星还不够")); }}>{T("兑换")}</button>
              ) : (
                <button className={"kbtn" + (on ? " pri" : "")} onClick={() => toggleEquip(it.id)}>{on ? T("取下") : T("佩戴")}</button>
              )}
            </div>
          );
        })}
      </div>
      {msg ? <div className="tp-msg">{msg}</div> : null}
    </div>
  );
}

function Settings() {
  const T = useT();
  const acc = getAccess();
  const pet = usePet();
  return (
    <div>
      <div className="hero"><h1>{T("设置")}</h1><p>{T("主题和背景可在右上角更换；图片只存在这台设备上。")}</p></div>
      <div className="card">
        <h2>{T("学习伙伴")}</h2>
        <label className="bb-toggle"><input type="checkbox" checked={pet.muted} onChange={(e) => setMuted(e.target.checked)} /> {T("静音（关闭示范发音）")}</label>
        <label className="bb-toggle"><input type="checkbox" checked={pet.hidden} onChange={(e) => setHidden(e.target.checked)} /> {T("隐藏右下角的学习伙伴")}</label>
        <p className="muted">{T("隐藏后右下角会留下一个小标签。进度、星星和已兑换的配饰都还在。")}</p>
      </div>
      <div className="card">
        <h2>{T("会员说明")}</h2>
        <p>{T("当前全部课程、听力和工具都免费开放。站点已预留会员接口，以后若开放会员，不会清空你已经保存在本机的学习进度。现在没有支付功能，也不会向你收费。")}</p>
        <div className="note">{T("目前身份")}：{acc.tier === "member" ? T("会员") : T("免费学习")}</div>
      </div>
      <div className="card">
        <h2>{T("老师查看页")}</h2>
        <p><a href="#/teacher">{T("打开老师查看页")}</a> · <a href="#/card">{T("生成学习卡")}</a></p>
      </div>
      <div className="card">
        <h2>{T("关于口音")}</h2>
        <p>{T("规则讲解以北部（河内）口音为准。示范音频来自微软 vi-VN-HoaiMyNeural 与 vi-VN-NamMinhNeural，官方未标注南北；这是目前边路 TTS 仅有的两个越南语神经音色。若你发现某句读音更接近南部，请以课文说明为准。欢迎用母语者录音替换。")}</p>
      </div>
    </div>
  );
}

void t; void LESSONS; void LSETS; void awardXp; void progress;
