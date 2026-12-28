// Rama de azahar (flor del limonero) dibujada en SVG.
const PETAL = "M0 0C-24 -18 -40 -62 -17 -98C-11 -108 9 -109 16 -98C40 -62 24 -18 0 0Z";
const LEAF = "M0 0C34 -44 92 -58 150 -34C112 8 48 28 0 0Z";

function Flower({ x, y, s, r = 0 }: { x: number; y: number; s: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a + (i % 2 ? 4 : -3)}) scale(${i % 2 ? 0.96 : 1.04} ${i % 3 ? 1 : 0.93})`}>
          <path d={PETAL} fill="url(#az-petal)" />
          <path d="M0 -14C-3 -40 -2 -66 1 -88" stroke="#cfdcc3" strokeWidth="1.4" fill="none" />
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 25.7})`}>
          <line y1="-4" y2={i % 2 ? -27 : -34} stroke="#f7f6df" strokeWidth="2" />
          <ellipse cy={i % 2 ? -29 : -36} rx="2.8" ry="4.6" fill="#f3d93b" />
        </g>
      ))}
      <circle r="7.5" fill="#a9bf5a" />
    </g>
  );
}

function Leaf({ x, y, s, r, dark }: { x: number; y: number; s: number; r: number; dark?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={LEAF} fill={dark ? "#2c5a3c" : "#437a4c"} />
      <path d="M4 -1C48 -14 96 -28 146 -33" stroke={dark ? "#4b7d57" : "#73a56f"} strokeWidth="1.8" fill="none" />
    </g>
  );
}

function Bud({ x, y, s, r }: { x: number; y: number; s: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0C-17 -8 -20 -40 0 -58C20 -40 17 -8 0 0Z" fill="url(#az-petal)" />
      <path d="M-11 -5C-8 -16 8 -16 11 -5C6 4 -6 4 -11 -5Z" fill="#6d9a55" />
    </g>
  );
}

export function Branch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 680" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="az-petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="108">
          <stop offset="0" stopColor="#dde8cf" />
          <stop offset=".45" stopColor="#fbfcf5" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#6b7f4a" strokeLinecap="round">
        <path d="M640 40C520 120 420 210 330 340C270 430 230 520 180 650" strokeWidth="9" />
        <path d="M430 215C360 190 290 170 210 175" strokeWidth="6" />
        <path d="M300 385C380 420 440 470 480 540" strokeWidth="6" />
        <path d="M248 490C200 470 160 462 110 470" strokeWidth="5" />
      </g>
      <Leaf x={520} y={122} s={1.05} r={-112} dark />
      <Leaf x={470} y={172} s={1.1} r={42} />
      <Leaf x={370} y={285} s={1.15} r={18} dark />
      <Leaf x={335} y={335} s={1} r={196} />
      <Leaf x={228} y={540} s={1.05} r={28} />
      <Leaf x={205} y={590} s={0.95} r={190} dark />
      <Leaf x={280} y={180} s={0.9} r={-128} />
      <Leaf x={420} y={445} s={0.9} r={-8} dark />
      <Bud x={118} y={470} s={1} r={-78} />
      <Bud x={150} y={466} s={0.75} r={-20} />
      <Bud x={486} y={545} s={1.05} r={150} />
      <Flower x={385} y={228} s={1.28} r={12} />
      <Flower x={196} y={190} s={0.95} r={-26} />
      <Flower x={292} y={424} s={1.08} r={38} />
      <Flower x={446} y={492} s={0.72} r={-12} />
    </svg>
  );
}
