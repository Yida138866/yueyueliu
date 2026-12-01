// 溜溜 — original kawaii mascot (round peach body + nón lá). Not copied from any site.
export function Liuliu({ mood = "happy", size = 200 }: { mood?: "happy" | "sad" | "eat"; size?: number }) {
  const blush = mood === "sad" ? 0.15 : 0.45;
  const mouth = mood === "sad"
    ? "M88 132 Q100 124 112 132"
    : mood === "eat"
    ? "M90 128 Q100 142 110 128"
    : "M88 128 Q100 142 112 128";
  return (
    <svg className="pet-bounce" width={size} height={size} viewBox="0 0 200 210" aria-hidden>
      <ellipse cx="100" cy="188" rx="48" ry="8" fill="rgba(0,0,0,.12)" />
      {/* nón lá */}
      <path d="M36 78 L100 28 L164 78 Z" fill="#e8c56a" stroke="#b8862a" strokeWidth="2" />
      <path d="M36 78 L100 70 L164 78" fill="none" stroke="#c4963a" strokeWidth="1.5" />
      <path d="M100 28 L100 78" stroke="#c4963a" strokeWidth="1.2" />
      <circle cx="100" cy="72" r="5" fill="#d4a84a" />
      {/* body */}
      <ellipse cx="100" cy="128" rx="58" ry="62" fill="#ffc6b8" />
      <ellipse cx="100" cy="138" rx="46" ry="42" fill="#ffd8ce" opacity=".7" />
      {/* ears peeking */}
      <ellipse cx="58" cy="96" rx="10" ry="12" fill="#ffb3a8" />
      <ellipse cx="142" cy="96" rx="10" ry="12" fill="#ffb3a8" />
      {/* eyes */}
      <ellipse cx="80" cy="118" rx="8" ry={mood === "sad" ? 5 : 9} fill="#3a2430" />
      <ellipse cx="120" cy="118" rx="8" ry={mood === "sad" ? 5 : 9} fill="#3a2430" />
      <circle cx="77" cy="115" r="3" fill="#fff" />
      <circle cx="117" cy="115" r="3" fill="#fff" />
      {/* blush */}
      <ellipse cx="64" cy="132" rx="10" ry="6" fill="#f08090" opacity={blush} />
      <ellipse cx="136" cy="132" rx="10" ry="6" fill="#f08090" opacity={blush} />
      {/* mouth */}
      <path d={mouth} fill="none" stroke="#c45a6a" strokeWidth="3" strokeLinecap="round" />
      {/* little arms */}
      <ellipse cx="44" cy="140" rx="10" ry="7" fill="#ffc6b8" transform="rotate(-20 44 140)" />
      <ellipse cx="156" cy="140" rx="10" ry="7" fill="#ffc6b8" transform="rotate(20 156 140)" />
      {/* feet */}
      <ellipse cx="80" cy="186" rx="12" ry="7" fill="#f0a898" />
      <ellipse cx="120" cy="186" rx="12" ry="7" fill="#f0a898" />
    </svg>
  );
}

export const SHOP: { id: string; zh: string; star: number; emoji: string; preview?: boolean }[] = [
  { id: "lotus", zh: "一朵莲花", star: 6, emoji: "🪷" },
  { id: "nonla", zh: "小斗笠", star: 8, emoji: "👒" },
  { id: "lantern", zh: "一盏灯笼", star: 10, emoji: "🏮" },
  { id: "pho", zh: "一碗河粉（摆设）", star: 12, emoji: "🍜" },
  { id: "plant", zh: "盆栽绿植", star: 8, emoji: "🌿" },
  { id: "tea", zh: "一杯热茶", star: 7, emoji: "🍵" },
  { id: "bike", zh: "迷你单车", star: 14, emoji: "🚲" },
  { id: "cushion", zh: "软垫子", star: 9, emoji: "🪑" },
  { id: "lamp", zh: "星星灯", star: 15, emoji: "⭐" },
  { id: "fish", zh: "小锦鲤挂饰", star: 11, emoji: "🐟" },
  { id: "bow", zh: "织带蝴蝶结", star: 8, emoji: "🎀" },
  { id: "frame", zh: "纪念相框", star: 18, emoji: "🖼️", preview: true }, // reserved for future member, still free now
];

export function Room({ owned, size = 320 }: { owned: string[]; size?: number }) {
  const has = (id: string) => owned.includes(id);
  return (
    <div className="pet-room" style={{ width: "100%", maxWidth: size, margin: "0 auto" }}>
      <svg viewBox="0 0 320 260" width="100%" role="img" aria-label="溜溜的房间">
        <rect width="320" height="260" fill="url(#sky)" />
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cce8f0" />
            <stop offset="1" stopColor="#efe4d0" />
          </linearGradient>
        </defs>
        <rect y="190" width="320" height="70" fill="#e8d5b8" />
        <rect y="186" width="320" height="8" fill="#d8c4a0" />
        {has("lamp") ? <g transform="translate(250 30)"><circle cx="20" cy="20" r="16" fill="#ffe08a" opacity=".9" /><text x="12" y="28" fontSize="18">⭐</text></g> : null}
        {has("lantern") ? <g transform="translate(24 20)"><text fontSize="28">🏮</text></g> : null}
        {has("plant") ? <g transform="translate(20 150)"><text fontSize="32">🌿</text></g> : null}
        {has("lotus") ? <g transform="translate(250 150)"><text fontSize="30">🪷</text></g> : null}
        {has("pho") ? <g transform="translate(40 175)"><text fontSize="24">🍜</text></g> : null}
        {has("tea") ? <g transform="translate(250 180)"><text fontSize="22">🍵</text></g> : null}
        {has("bike") ? <g transform="translate(210 195)"><text fontSize="28">🚲</text></g> : null}
        {has("cushion") ? <g><ellipse cx="160" cy="210" rx="50" ry="12" fill="#e8a0b0" /><ellipse cx="160" cy="206" rx="46" ry="9" fill="#f0b8c4" /></g> : null}
        {has("fish") ? <g transform="translate(140 40)"><text fontSize="24">🐟</text></g> : null}
        {has("frame") ? <g transform="translate(80 30)"><rect width="36" height="30" rx="3" fill="#f5e6c8" stroke="#b8862a" /><text x="8" y="22" fontSize="16">📷</text></g> : null}
        <g transform="translate(80 50)">
          <Liuliu size={160} />
        </g>
        {has("bow") ? <g transform="translate(148 86)"><text fontSize="20">🎀</text></g> : null}
        {has("nonla") ? null : null}
      </svg>
    </div>
  );
}
