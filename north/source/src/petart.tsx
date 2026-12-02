import React from "react";

export type BuddyId = "liuliu" | "lianlian" | "feifei" | "daodao";
export type BuddyMood = "idle" | "happy" | "think";
export type BuddyMeta = { id: BuddyId; name: string; line: string; accent: string };
export const BUDDIES: BuddyMeta[] = [
  { id: "liuliu", name: "溜溜", line: "戴着小斗笠的软桃子，爱陪你把每个音读准。", accent: "#f4a27a" },
  { id: "lianlian", name: "莲莲", line: "从莲池里探出头的温柔花苞，说话轻轻的。", accent: "#e88aa8" },
  { id: "feifei", name: "啡啡", line: "一杯爱聊天的越南咖啡，总想再练一句。", accent: "#c48a5a" },
  { id: "daodao", name: "稻稻", line: "田间的小水牛，稳稳当当，不怕多练几遍。", accent: "#8a8f7a" },
];
export function buddyMeta(id: string | undefined): BuddyMeta {
  return BUDDIES.find((b) => b.id === id) || BUDDIES[0];
}
export function buddySrc(id?: string, mood?: string, size?: number): string {
  const cid = BUDDIES.some((b) => b.id === id) ? (id as BuddyId) : "liuliu";
  const m: BuddyMood = mood === "happy" || mood === "cheer" ? "happy" : mood === "think" ? "think" : "idle";
  const sz = size && size <= 96 ? 192 : 512;
  return `./assets/buddies/${cid}-${m}-${sz}.webp`;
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

type Anchor = { x: number; y: number; s?: number; r?: number };
const ANCHORS: Record<BuddyId, Record<string, Anchor>> = {
  liuliu: {
    bow: { x: 78, y: 30, s: 1 }, lotus: { x: 22, y: 38, s: 1 }, lamp: { x: 24, y: 26, s: 0.9 },
    lantern: { x: 88, y: 52, s: 1 }, fish: { x: 16, y: 58, s: 1 }, tea: { x: 88, y: 72, s: 1 },
    pho: { x: 18, y: 86, s: 1 }, plant: { x: 90, y: 84, s: 0.95 }, bike: { x: 16, y: 48, s: 0.85 },
    frame: { x: 13, y: 42, s: 0.8 }, cushion: { x: 50, y: 95, s: 1.15 },
  },
  lianlian: {
    nonla: { x: 50, y: 9, s: 0.82 }, bow: { x: 82, y: 36, s: 1 }, lotus: { x: 18, y: 36, s: 0.9 },
    lamp: { x: 28, y: 14, s: 0.85 }, lantern: { x: 90, y: 52, s: 1 }, fish: { x: 12, y: 58, s: 1 },
    tea: { x: 90, y: 74, s: 1 }, pho: { x: 16, y: 90, s: 1 }, plant: { x: 90, y: 88, s: 0.95 },
    bike: { x: 14, y: 74, s: 0.85 }, frame: { x: 10, y: 48, s: 0.8 }, cushion: { x: 50, y: 95, s: 1.15 },
  },
  feifei: {
    nonla: { x: 28, y: 10, s: 0.72 }, bow: { x: 76, y: 10, s: 0.95 }, lotus: { x: 16, y: 28, s: 0.9 },
    lamp: { x: 20, y: 16, s: 0.85 }, lantern: { x: 90, y: 44, s: 1 }, fish: { x: 12, y: 52, s: 1 },
    tea: { x: 90, y: 70, s: 0.9 }, pho: { x: 16, y: 90, s: 1 }, plant: { x: 90, y: 88, s: 0.95 },
    bike: { x: 14, y: 74, s: 0.85 }, frame: { x: 12, y: 38, s: 0.8 }, cushion: { x: 50, y: 97, s: 1.15 },
  },
  daodao: {
    nonla: { x: 50, y: 8, s: 0.68 }, bow: { x: 84, y: 32, s: 1 }, lotus: { x: 16, y: 34, s: 0.9 },
    lamp: { x: 20, y: 22, s: 0.85 }, lantern: { x: 92, y: 52, s: 1 }, fish: { x: 10, y: 56, s: 1 },
    tea: { x: 92, y: 74, s: 1 }, pho: { x: 14, y: 92, s: 1 }, plant: { x: 92, y: 90, s: 0.95 },
    bike: { x: 12, y: 74, s: 0.85 }, frame: { x: 10, y: 46, s: 0.8 }, cushion: { x: 50, y: 97, s: 1.2 },
  },
};

const ST = "#4A2F22";
function AccItem({ id }: { id: string }) {
  switch (id) {
    case "nonla":
      return (
        <g>
          <ellipse cx="0" cy="5" rx="16" ry="3.4" fill="#C9A44A" stroke={ST} strokeWidth="1.8" />
          <path d="M-8 3.5 Q0 -8 8 3.5Z" fill="#E8C96A" stroke={ST} strokeWidth="1.6" />
          <path d="M-5 2 L0 -6 L5 2" fill="none" stroke="#8A6A28" strokeWidth="0.7" />
          <rect x="-1.4" y="3" width="2.8" height="3" rx="0.6" fill="#8A6A28" />
        </g>
      );
    case "bow":
      return (
        <g>
          <ellipse cx="-6" cy="0" rx="6.5" ry="4.5" fill="#E57AA0" stroke={ST} strokeWidth="1.5" />
          <ellipse cx="6" cy="0" rx="6.5" ry="4.5" fill="#E57AA0" stroke={ST} strokeWidth="1.5" />
          <circle cx="0" cy="0" r="2.8" fill="#C45A7C" stroke={ST} strokeWidth="1.3" />
        </g>
      );
    case "lotus":
      return (
        <g>
          <path d="M0 7 Q-8 1 -3 -6 Q0 -1 3 -6 Q8 1 0 7Z" fill="#F3B4C4" stroke={ST} strokeWidth="1.5" />
          <circle cx="0" cy="1" r="2.2" fill="#F3D36A" stroke={ST} strokeWidth="1" />
        </g>
      );
    case "lamp":
      return (
        <g>
          <polygon points="0,-8 2.2,-2.2 8,0 2.2,2.2 0,8 -2.2,2.2 -8,0 -2.2,-2.2" fill="#F3D36A" stroke={ST} strokeWidth="1.5" />
        </g>
      );
    case "lantern":
      return (
        <g>
          <line x1="0" y1="-12" x2="0" y2="-4" stroke={ST} strokeWidth="1.6" />
          <rect x="-7" y="-4" width="14" height="16" rx="5" fill="#D94A3A" stroke={ST} strokeWidth="1.6" />
          <rect x="-7" y="3" width="14" height="3" fill="#F3D36A" />
          <line x1="0" y1="12" x2="0" y2="15" stroke={ST} strokeWidth="1.2" />
        </g>
      );
    case "fish":
      return (
        <g>
          <ellipse cx="0" cy="0" rx="8" ry="5" fill="#E07A5A" stroke={ST} strokeWidth="1.5" />
          <polygon points="7,0 14,-4.5 14,4.5" fill="#C45A3C" stroke={ST} strokeWidth="1.3" />
          <circle cx="-3" cy="-1" r="1.1" fill={ST} />
        </g>
      );
    case "tea":
      return (
        <g>
          <path d="M-7 -1 h11 a6 6 0 0 1 0 12 h-11 z" fill="#F4EFE4" stroke={ST} strokeWidth="1.5" />
          <path d="M4 2 q7 2 0 8" fill="none" stroke={ST} strokeWidth="1.5" />
          <ellipse cx="-1.5" cy="1.2" rx="4.5" ry="1.8" fill="#7D9A5A" />
        </g>
      );
    case "pho":
      return (
        <g>
          <ellipse cx="0" cy="1" rx="11" ry="5" fill="#F4EFE4" stroke={ST} strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="8" ry="3" fill="#E8C96A" />
          <path d="M-3 -1 Q-1 -4 1 -1" fill="none" stroke="#C45A3C" strokeWidth="1" />
        </g>
      );
    case "plant":
      return (
        <g>
          <rect x="-5" y="3" width="10" height="7" rx="1.2" fill="#C45A3C" stroke={ST} strokeWidth="1.4" />
          <path d="M0 3 Q-9 -10 -3 -14" fill="none" stroke="#3D7A4A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M0 3 Q9 -8 5 -14" fill="none" stroke="#4D9A5A" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="-4" cy="-10" rx="3.5" ry="2.4" fill="#6AAA5A" stroke={ST} strokeWidth="0.8" />
          <ellipse cx="6" cy="-10" rx="3.5" ry="2.4" fill="#6AAA5A" stroke={ST} strokeWidth="0.8" />
        </g>
      );
    case "bike":
      return (
        <g stroke={ST} fill="none" strokeWidth="1.6">
          <circle cx="-7" cy="4" r="5.5" />
          <circle cx="8" cy="4" r="5.5" />
          <path d="M-7 4 L1 -4 L8 4 M1 -4 L1 -8" />
        </g>
      );
    case "frame":
      return (
        <g>
          <rect x="-8" y="-7" width="16" height="14" rx="2" fill="#F4EFE4" stroke={ST} strokeWidth="2" />
          <circle cx="0" cy="-1" r="2.4" fill="#F4A27A" />
        </g>
      );
    case "cushion":
      return (
        <g>
          <ellipse cx="0" cy="0" rx="22" ry="5.5" fill="#E8C96A" stroke={ST} strokeWidth="1.6" />
          <ellipse cx="0" cy="-1" rx="16" ry="3" fill="#F3D36A" opacity=".7" />
        </g>
      );
    default:
      return null;
  }
}

function Acc({ id, equipped }: { id: BuddyId; equipped?: string[] }) {
  const map = ANCHORS[id] || ANCHORS.liuliu;
  const items = (equipped || []).filter((k) => map[k] && !(id === "liuliu" && k === "nonla"));
  if (!items.length) return null;
  // cushion first (behind), hats/head next, handheld last
  const order = ["cushion", "nonla", "lamp", "bow", "lotus", "frame", "bike", "fish", "lantern", "tea", "plant", "pho"];
  const sorted = [...items].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return (
    <svg className="bb-acc" viewBox="0 0 100 100" aria-hidden="true">
      {sorted.map((k) => {
        const a = map[k];
        const s = a.s ?? 1;
        return (
          <g key={k} transform={`translate(${a.x} ${a.y}) scale(${s}) rotate(${a.r || 0})`}>
            <AccItem id={k} />
          </g>
        );
      })}
    </svg>
  );
}

export function BuddyArt(props: { id?: BuddyId | string; size?: number; mood?: string; equipped?: string[]; title?: string }) {
  const id = (BUDDIES.some((b) => b.id === props.id) ? props.id : "liuliu") as BuddyId;
  const size = props.size ?? 160;
  const src = buddySrc(id, props.mood, size);
  return (
    <span className="yll-buddy-art" style={{ width: size, height: size }} role={props.title ? "img" : undefined} aria-label={props.title} aria-hidden={!props.title}>
      <img src={src} alt="" width={size} height={size} draggable={false} />
      <Acc id={id} equipped={props.equipped} />
    </span>
  );
}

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
