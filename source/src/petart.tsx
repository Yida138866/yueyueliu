import React from "react";

export type BuddyId = "liuliu" | "lianlian" | "feifei" | "daodao";
export type BuddyMeta = {
  id: BuddyId;
  name: string;
  line: string;
  accent: string;
};
export const BUDDIES: BuddyMeta[] = [
  { id: "liuliu", name: "溜溜", line: "戴着小斗笠的软桃子，爱陪你把每个音读准。", accent: "#f4a27a" },
  { id: "lianlian", name: "莲莲", line: "从莲池里探出头的温柔花苞，说话轻轻的。", accent: "#e88aa8" },
  { id: "feifei", name: "啡啡", line: "一杯爱聊天的越南咖啡，总想再练一句。", accent: "#c48a5a" },
  { id: "daodao", name: "稻稻", line: "田间的小水牛，稳稳当当，不怕多练几遍。", accent: "#8a8f7a" },
];
export function buddyMeta(id: string | undefined): BuddyMeta {
  return BUDDIES.find((b) => b.id === id) || BUDDIES[0];
}

export type ShopItem = { id: string; name: string; star: number; emoji: string; hint: string };
export const SHOP: ShopItem[] = [
  { id: "lotus", name: "莲花别针", star: 2, emoji: "🪷", hint: "别在耳边，安静又好看" },
  { id: "nonla", name: "小斗笠", star: 3, emoji: "👒", hint: "最经典的头饰" },
  { id: "lantern", name: "迷你灯笼", star: 3, emoji: "🏮", hint: "挂在身旁，夜里也暖" },
  { id: "pho", name: "迷你河粉碗", star: 4, emoji: "🍜", hint: "手边的小吃道具" },
  { id: "plant", name: "迷你盆栽", star: 2, emoji: "🌱", hint: "一株小小的绿" },
  { id: "tea", name: "随身茶杯", star: 2, emoji: "🍵", hint: "一口茶，再读一句" },
  { id: "bike", name: "单车徽章", star: 5, emoji: "🚲", hint: "别在身上的小车" },
  { id: "cushion", name: "小坐垫", star: 2, emoji: "🟡", hint: "坐得更稳" },
  { id: "lamp", name: "星星发卡", star: 4, emoji: "✨", hint: "亮晶晶的头饰" },
  { id: "fish", name: "锦鲤挂饰", star: 3, emoji: "🐟", hint: "轻轻晃一晃" },
  { id: "bow", name: "织带蝴蝶结", star: 2, emoji: "🎀", hint: "软软地扎在头上" },
  { id: "frame", name: "纪念徽章", star: 3, emoji: "🖼️", hint: "记下一起学习的日子" },
];

function Acc(props: { equipped?: string[]; size: number }) {
  const eq = new Set(props.equipped || []);
  const s = props.size;
  return (
    <g className="bb-acc">
      {eq.has("cushion") && <ellipse cx="100" cy="178" rx="48" ry="9" fill="#e8c96a" stroke="#c9a227" strokeWidth="2" />}
      {eq.has("nonla") && (
        <g transform="translate(100,28)">
          <ellipse cx="0" cy="8" rx="42" ry="8" fill="#c9a44a" />
          <path d="M-14 6 Q0 -10 14 6" fill="#e8c96a" stroke="#8a6a28" strokeWidth="1.5" />
          <rect x="-3" y="6" width="6" height="6" rx="1" fill="#8a6a28" />
        </g>
      )}
      {eq.has("bow") && (
        <g transform="translate(138,58)">
          <ellipse cx="-8" cy="0" rx="9" ry="6" fill="#e57aa0" />
          <ellipse cx="8" cy="0" rx="9" ry="6" fill="#e57aa0" />
          <circle cx="0" cy="0" r="4" fill="#c45a7c" />
        </g>
      )}
      {eq.has("lotus") && (
        <g transform="translate(58,70)">
          <path d="M0 10 Q-8 0 -2 -8 Q0 0 2 -8 Q8 0 0 10" fill="#e88aa8" />
          <circle cx="0" cy="2" r="3" fill="#f3d36a" />
        </g>
      )}
      {eq.has("lamp") && (
        <g transform="translate(64,52)">
          <polygon points="0,-8 2,-2 8,0 2,2 0,8 -2,2 -8,0 -2,-2" fill="#f3d36a" stroke="#d4a017" strokeWidth="0.8" />
        </g>
      )}
      {eq.has("lantern") && (
        <g transform="translate(154,96)">
          <line x1="0" y1="-14" x2="0" y2="-4" stroke="#8a6a28" strokeWidth="1.5" />
          <rect x="-8" y="-4" width="16" height="18" rx="6" fill="#d94a3a" />
          <rect x="-8" y="4" width="16" height="3" fill="#f3d36a" />
        </g>
      )}
      {eq.has("fish") && (
        <g transform="translate(48,120)">
          <ellipse cx="0" cy="0" rx="10" ry="6" fill="#e07a5a" />
          <polygon points="8,0 16,-5 16,5" fill="#c45a3c" />
          <circle cx="-3" cy="-1" r="1.2" fill="#1a1a1a" />
        </g>
      )}
      {eq.has("tea") && (
        <g transform="translate(156,130)">
          <path d="M-8 0 h12 a6 6 0 0 1 0 12 h-12 z" fill="#f4efe4" stroke="#8a6a28" strokeWidth="1.2" />
          <path d="M4 3 q8 2 0 8" fill="none" stroke="#8a6a28" strokeWidth="1.4" />
          <ellipse cx="-2" cy="2" rx="5" ry="2" fill="#7d9a5a" />
        </g>
      )}
      {eq.has("pho") && (
        <g transform="translate(44,150)">
          <ellipse cx="0" cy="0" rx="14" ry="6" fill="#f4efe4" stroke="#c9a44a" strokeWidth="1.4" />
          <ellipse cx="0" cy="-1" rx="10" ry="3.5" fill="#e8c96a" />
        </g>
      )}
      {eq.has("plant") && (
        <g transform="translate(156,150)">
          <rect x="-6" y="4" width="12" height="8" rx="1" fill="#c45a3c" />
          <path d="M0 4 Q-10 -10 -4 -14" fill="none" stroke="#3d7a4a" strokeWidth="2" />
          <path d="M0 4 Q10 -8 6 -14" fill="none" stroke="#4d9a5a" strokeWidth="2" />
        </g>
      )}
      {eq.has("bike") && (
        <g transform="translate(44,96)" stroke="#3d5a7a" fill="none" strokeWidth="1.6">
          <circle cx="0" cy="8" r="6" />
          <circle cx="16" cy="8" r="6" />
          <path d="M0 8 L8 0 L16 8 M8 0 L8 -4" />
        </g>
      )}
      {eq.has("frame") && (
        <g transform="translate(24,88)">
          <rect x="0" y="0" width="16" height="14" rx="2" fill="#f4efe4" stroke="#c9a44a" strokeWidth="2" />
          <circle cx="8" cy="6" r="2" fill="#f4a27a" />
        </g>
      )}
      {s ? null : null}
    </g>
  );
}

function Face(props: { cx: number; cy: number; mood?: string; scale?: number }) {
  const { cx, cy, mood } = props;
  const sc = props.scale || 1;
  const happy = mood !== "sad";
  return (
    <g transform={`translate(${cx},${cy}) scale(${sc})`}>
      <ellipse cx="-16" cy="0" rx="4.2" ry="5.2" fill="#1a1a1a" />
      <ellipse cx="16" cy="0" rx="4.2" ry="5.2" fill="#1a1a1a" />
      <circle cx="-14.5" cy="-1.4" r="1.4" fill="#fff" />
      <circle cx="17.5" cy="-1.4" r="1.4" fill="#fff" />
      {happy
        ? <path d="M-8 14 Q0 22 8 14" fill="none" stroke="#c45a3c" strokeWidth="2.2" strokeLinecap="round" />
        : <path d="M-8 18 Q0 12 8 18" fill="none" stroke="#c45a3c" strokeWidth="2.2" strokeLinecap="round" />}
      <ellipse cx="-28" cy="10" rx="7" ry="4" fill="#f3b8a8" opacity=".7" />
      <ellipse cx="28" cy="10" rx="7" ry="4" fill="#f3b8a8" opacity=".7" />
    </g>
  );
}

function LiuliuBody({ mood }: { mood?: string }) {
  return (
    <g>
      <ellipse cx="100" cy="168" rx="40" ry="8" fill="#000" opacity=".08" />
      <ellipse cx="100" cy="118" rx="58" ry="54" fill="#f7c3a4" />
      <ellipse cx="100" cy="128" rx="46" ry="38" fill="#f9d4bc" />
      <circle cx="52" cy="118" r="14" fill="#f7c3a4" />
      <circle cx="148" cy="118" r="14" fill="#f7c3a4" />
      <ellipse cx="78" cy="164" rx="10" ry="8" fill="#e8a888" />
      <ellipse cx="122" cy="164" rx="10" ry="8" fill="#e8a888" />
      {/* built-in leaf hat — hidden if a shop nón lá is equipped, drawn in Acc */}
      <g className="bb-default-hat">
        <ellipse cx="100" cy="66" rx="54" ry="10" fill="#d4b06a" />
        <path d="M70 64 Q100 42 130 64" fill="#e8c96a" stroke="#8a6a28" strokeWidth="1.4" />
        <rect x="96" y="62" width="8" height="8" rx="1" fill="#8a6a28" />
      </g>
      <Face cx={100} cy={112} mood={mood} />
    </g>
  );
}

function LianlianBody({ mood }: { mood?: string }) {
  return (
    <g>
      <ellipse cx="100" cy="172" rx="42" ry="8" fill="#000" opacity=".08" />
      <path d="M100 170 C40 150 36 90 70 64 Q100 88 130 64 C164 90 160 150 100 170Z" fill="#f3b4c4" />
      <path d="M100 166 C52 148 50 96 78 76 Q100 96 122 76 C150 96 148 148 100 166Z" fill="#f8cdd8" />
      <ellipse cx="100" cy="118" rx="36" ry="32" fill="#fff6e8" />
      <g>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={100 + Math.cos((a * Math.PI) / 180) * 10} cy={118 + Math.sin((a * Math.PI) / 180) * 8} rx="4" ry="3.2" fill="#e8c96a" />
        ))}
      </g>
      <path d="M48 128 Q28 110 40 90" fill="none" stroke="#4d9a5a" strokeWidth="6" strokeLinecap="round" />
      <path d="M152 128 Q172 110 160 90" fill="none" stroke="#4d9a5a" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 96 Q28 80 48 78" fill="#7dba6a" />
      <path d="M160 96 Q172 80 152 78" fill="#7dba6a" />
      <Face cx={100} cy={108} mood={mood} scale={0.92} />
    </g>
  );
}

function FeifeiBody({ mood }: { mood?: string }) {
  return (
    <g>
      <ellipse cx="100" cy="174" rx="36" ry="7" fill="#000" opacity=".08" />
      <path d="M62 86 h76 v70 a16 16 0 0 1 -16 16 h-44 a16 16 0 0 1 -16 -16 z" fill="#f4efe4" stroke="#6b4423" strokeWidth="2.4" />
      <path d="M66 100 h68 v20 h-68 z" fill="#c48a5a" />
      <ellipse cx="100" cy="86" rx="38" ry="10" fill="#efe6d4" stroke="#6b4423" strokeWidth="2.4" />
      <ellipse cx="100" cy="84" rx="28" ry="6" fill="#d9b896" />
      <path d="M118 70 q8 -28 22 -28" fill="none" stroke="#8a6a28" strokeWidth="3" strokeLinecap="round" />
      <circle cx="140" cy="40" r="5" fill="#8a6a28" />
      <circle cx="100" cy="78" r="5" fill="#fff8ee" opacity=".8" />
      <Face cx={100} cy={128} mood={mood} scale={0.88} />
    </g>
  );
}

function DaodaoBody({ mood }: { mood?: string }) {
  return (
    <g>
      <ellipse cx="100" cy="174" rx="44" ry="8" fill="#000" opacity=".08" />
      <ellipse cx="100" cy="118" rx="56" ry="50" fill="#a8a48c" />
      <ellipse cx="100" cy="132" rx="40" ry="28" fill="#c8c2aa" />
      <ellipse cx="100" cy="128" rx="28" ry="18" fill="#efe6d0" />
      <path d="M52 70 Q40 44 58 52" fill="#8a8670" stroke="#5a5644" strokeWidth="1.6" />
      <path d="M148 70 Q160 44 142 52" fill="#8a8670" stroke="#5a5644" strokeWidth="1.6" />
      <ellipse cx="48" cy="124" rx="12" ry="14" fill="#9a967e" />
      <ellipse cx="152" cy="124" rx="12" ry="14" fill="#9a967e" />
      <ellipse cx="78" cy="166" rx="11" ry="8" fill="#6b6758" />
      <ellipse cx="122" cy="166" rx="11" ry="8" fill="#6b6758" />
      <path d="M100 54 Q96 28 90 20 Q100 24 110 20 Q104 28 100 54" fill="#6aaa5a" />
      <ellipse cx="100" cy="138" rx="8" ry="5" fill="#5a4030" />
      <Face cx={100} cy={108} mood={mood} />
    </g>
  );
}

export function BuddyArt(props: { id?: BuddyId | string; size?: number; mood?: string; equipped?: string[]; title?: string }) {
  const id = (props.id as BuddyId) || "liuliu";
  const size = props.size ?? 160;
  const eq = props.equipped || [];
  const hideDefaultHat = id === "liuliu" && eq.includes("nonla");
  const Body = id === "lianlian" ? LianlianBody : id === "feifei" ? FeifeiBody : id === "daodao" ? DaodaoBody : LiuliuBody;
  return (
    <svg className={"yll-buddy-art" + (hideDefaultHat ? " no-default-hat" : "")} width={size} height={size} viewBox="0 0 200 200" aria-hidden={!props.title} role={props.title ? "img" : "presentation"}>
      {props.title ? <title>{props.title}</title> : null}
      <Body mood={props.mood} />
      <Acc equipped={eq} size={size} />
    </svg>
  );
}

/** @deprecated keep alias so older imports still compile */
export function Liuliu(props: { size?: number; mood?: string }) {
  return <BuddyArt id="liuliu" size={props.size} mood={props.mood} />;
}

export function Wardrobe(props: { buddyId?: BuddyId | string; owned: string[]; equipped?: string[]; mood?: string }) {
  const owned = new Set(props.owned);
  return (
    <div className="yll-room yll-wardrobe">
      <div className="yll-room-stage">
        <BuddyArt id={props.buddyId} size={200} mood={props.mood} equipped={props.equipped} />
      </div>
      <div className="yll-room-shelf" aria-hidden="true">
        {SHOP.filter((s) => owned.has(s.id)).map((s) => (
          <span key={s.id} className={"yll-room-item" + ((props.equipped || []).includes(s.id) ? " on" : "")} title={s.name}>{s.emoji}</span>
        ))}
      </div>
    </div>
  );
}
export const Room = Wardrobe;
