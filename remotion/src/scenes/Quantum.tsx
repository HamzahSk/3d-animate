import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

const W = 1080;
const H = 1920;
const FPS = 30;
const DURATION = 90;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

// Raw narration lives in public/audio/quantum-voice/raw/; scripts/fit-voice.mjs
// (run in CI before the render) tempo-fits each clip to its target duration.
const voiceCues = [
  { file: "quantum-01.mp3", from: 0.4 },
  { file: "quantum-02.mp3", from: 10.6 },
  { file: "quantum-03.mp3", from: 28.4 },
  { file: "quantum-04.mp3", from: 45.4 },
  { file: "quantum-05.mp3", from: 64.7 },
  { file: "quantum-06.mp3", from: 79.6 },
];

const visualStarts = [0, 10, 28, 45, 64.5, 79.5];
const sceneEnds = [10, 28, 45, 64.5, 79.5, 90];

const voiceLines = [
  { start: 0.4, end: 6.8, text: "Bayangkan sebuah komputer yang mampu memproses masalah tertentu dengan cara yang bahkan sulit dibayangkan oleh komputer biasa." },
  { start: 6.8, end: 7.9, text: "Namanya komputer quantum." },
  { start: 7.9, end: 10.1, text: "Tapi, apa yang membuatnya begitu istimewa?" },

  { start: 10.6, end: 16.4, text: "Komputer biasa bekerja menggunakan bit, yaitu satuan informasi yang hanya punya dua kemungkinan: nol atau satu." },
  { start: 16.4, end: 20.0, text: "Sementara itu, komputer quantum menggunakan sesuatu yang disebut qubit." },
  { start: 20.0, end: 26.2, text: "Nah, qubit punya sifat unik bernama superposisi, yang memungkinkan keadaan kuantum menjadi kombinasi nol dan satu sekaligus." },

  { start: 28.4, end: 33.1, text: "Tapi bukan berarti komputer quantum sekadar mencoba semua kemungkinan secara bersamaan." },
  { start: 33.1, end: 38.6, text: "Dengan prinsip superposisi, komputer quantum bisa memanipulasi amplitudo berbagai kemungkinan melalui operasi kuantum." },
  { start: 38.6, end: 42.0, text: "Di sinilah matematika dan fisika quantum bekerja bersama." },

  { start: 45.4, end: 48.1, text: "Ada juga fenomena bernama quantum entanglement." },
  { start: 48.1, end: 55.3, text: "Ketika dua qubit saling terhubung secara quantum, keadaan keduanya bisa memiliki korelasi yang sangat kuat, bahkan ketika terpisah jauh." },
  { start: 55.3, end: 61.8, text: "Fenomena ini membantu algoritma quantum tertentu melakukan perhitungan dengan cara yang berbeda dari komputer biasa." },

  { start: 64.7, end: 67.3, text: "Lalu, apakah komputer quantum selalu lebih cepat?" },
  { start: 67.3, end: 68.0, text: "Ternyata tidak!" },
  { start: 68.0, end: 74.3, text: "Komputer quantum hanya punya keunggulan untuk jenis masalah tertentu, seperti simulasi molekul dan beberapa persoalan matematika khusus." },
  { start: 74.3, end: 79.1, text: "Bahkan, teknologi ini masih menghadapi tantangan besar, seperti gangguan lingkungan dan kesalahan perhitungan." },

  { start: 79.6, end: 82.7, text: "Jadi, komputer quantum bukan sekadar komputer yang lebih cepat." },
  { start: 82.7, end: 87.1, text: "Melainkan teknologi yang membuka cara baru untuk memecahkan masalah yang sebelumnya sangat sulit." },
  { start: 87.1, end: 89.8, text: "Dan mungkin, ini baru permulaan revolusi komputasi berikutnya." },
];

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Space: React.FC<{ frame: number; glow?: number }> = ({ frame, glow = 0 }) => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at 50% 42%, #0b1428 0%, #070d1d 46%, #03050d 100%)",
      overflow: "hidden",
    }}
  >
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 74% 26%, rgba(56,140,200,${0.14 + glow * 0.08}) 0%, transparent 42%), radial-gradient(ellipse at 18% 74%, rgba(130,86,220,${0.12 + glow * 0.06}) 0%, transparent 38%)`,
      }}
    />
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="q-streak" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#59d9ff" stopOpacity="0" />
          <stop offset=".5" stopColor="#9be9ff" stopOpacity=".75" />
          <stop offset="1" stopColor="#59d9ff" stopOpacity="0" />
        </linearGradient>
        <pattern id="q-grid" width="90" height="90" patternUnits="userSpaceOnUse">
          <path d="M90 0H0V90" fill="none" stroke="#3f6fb5" strokeWidth="1" opacity=".16" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#q-grid)" opacity=".5" />
      <g>
        {Array.from({ length: 160 }, (_, i) => {
          const x = seeded(i + 1) * W;
          const y = seeded(i + 191) * H;
          const r = 0.6 + seeded(i + 423) * 2.1;
          const twinkle = 0.24 + 0.5 * ((Math.sin(frame / (13 + (i % 27)) + i) + 1) / 2);
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 5 === 0 ? "#8fd8ff" : "#eef2fa"} opacity={twinkle} />;
        })}
      </g>
      <g opacity={0.45}>
        {Array.from({ length: 12 }, (_, i) => {
          const y = ((seeded(i + 77) * H + frame * (0.6 + (i % 4) * 0.35)) % (H + 200)) - 100;
          const x = seeded(i + 55) * W;
          const len = 60 + seeded(i + 91) * 130;
          return <path key={i} d={`M${x} ${y}h${len}`} stroke="url(#q-streak)" strokeWidth={i % 3 === 0 ? 2 : 1} opacity={0.35} />;
        })}
      </g>
    </svg>
  </AbsoluteFill>
);

const QubitSphere: React.FC<{
  x: number;
  y: number;
  r: number;
  frame: number;
  id: string;
  scale?: number;
  tilt?: number;
  glow?: number;
  spin?: number;
  hue?: "cyan" | "violet";
}> = ({ x, y, r, frame, id, scale = 1, tilt = -14, glow = 1, spin = 1, hue = "cyan" }) => {
  const accents = hue === "violet" ? { a: "#b39dff", b: "#7c5cf5" } : { a: "#6fe0ff", b: "#2f9dff" };
  const arrowAngle = Math.sin(frame / (46 / spin)) * 36;
  const rotate = Math.sin(frame / 120) * 3 * spin;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={`${id}-core`}>
          <stop stopColor="#0d1730" />
          <stop offset=".72" stopColor="#070c1a" />
          <stop offset="1" stopColor="#04060f" />
        </radialGradient>
        <linearGradient id={`${id}-axis`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={accents.a} />
          <stop offset="1" stopColor={accents.b} />
        </linearGradient>
        <filter id={`${id}-soft`} x="-90%" y="-90%" width="280%" height="280%">
          <feGaussianBlur stdDeviation={r * 0.07} />
        </filter>
      </defs>
      <circle r={r * 1.42} fill={accents.b} opacity={0.09 * glow} />
      <circle r={r} fill={`url(#${id}-core)`} stroke={accents.a} strokeWidth={Math.max(2, r * 0.028)} opacity={0.95} />
      <g transform={`rotate(${tilt + rotate})`} fill="none" stroke={accents.a} strokeWidth={Math.max(1.2, r * 0.016)} opacity={0.5}>
        <ellipse rx={r} ry={r * 0.3} />
        <ellipse rx={r * 0.32} ry={r} />
        <ellipse rx={r * 0.32} ry={r} transform="rotate(60)" />
        <ellipse rx={r * 0.32} ry={r} transform="rotate(-60)" />
      </g>
      <g transform={`rotate(${arrowAngle})`}>
        <line x1="0" y1="0" x2="0" y2={-r * 0.84} stroke={`url(#${id}-axis)`} strokeWidth={Math.max(4, r * 0.075)} strokeLinecap="round" filter={`url(#${id}-soft)`} />
        <circle cy={-r * 0.84} r={r * 0.11} fill={accents.a} />
      </g>
      <circle cy={-r} r={Math.max(3, r * 0.045)} fill="#eaf6ff" opacity={0.9} />
      <circle cy={r} r={Math.max(3, r * 0.045)} fill="#eaf6ff" opacity={0.55} />
    </g>
  );
};

const SceneFrame: React.FC<{ children: React.ReactNode; localFrame: number; duration: number; glow?: number }> = ({
  children,
  localFrame,
  duration,
  glow = 0.4,
}) => {
  const fade = Math.min(
    interpolate(localFrame, [0, 16], [0, 1], { ...clamp }),
    interpolate(localFrame, [duration - 16, duration], [1, 0], { ...clamp }),
  );
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Space frame={localFrame} glow={glow} />
      {children}
    </AbsoluteFill>
  );
};

const Scene01: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 300], [0.55, 1.06], { easing: Easing.inOut(Easing.quad), ...clamp });
  const title = interpolate(frame, [14, 54], [0, 1], { easing: ease, ...clamp });
  const pulse = 0.7 + 0.3 * Math.sin(frame / 12);
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.7}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <QubitSphere x={540} y={1190} r={252} frame={frame} id="hook" scale={zoom} tilt={-15} />
        <ellipse cx={540} cy={1190} rx={392} ry={116} fill="none" stroke="#4fb9ff" strokeWidth="2" opacity={0.15 * pulse} transform="rotate(-15 540 1190)" />
        <g fill="#9fe9ff">
          {Array.from({ length: 10 }, (_, i) => {
            const a = frame * 0.03 + (i * Math.PI * 2) / 10;
            const rr = 330 + (i % 3) * 55;
            return (
              <circle
                key={i}
                cx={540 + Math.cos(a) * rr}
                cy={1190 + Math.sin(a) * rr * 0.6}
                r={2.4 + (i % 2) * 1.4}
                opacity={0.5 + 0.4 * Math.sin(frame / 9 + i)}
              />
            );
          })}
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 74,
          right: 74,
          textAlign: "center",
          opacity: title,
          transform: `translateY(${interpolate(title, [0, 1], [34, 0], clamp)}px)`,
        }}
      >
        <div style={eyebrow}>SAINS KOMPUTASI · 90 DETIK</div>
        <h1 style={{ ...titleStyle, marginTop: 26, fontSize: 84, lineHeight: 1.07 }}>
          KENAPA KOMPUTER
          <br />
          <span style={{ color: "#5fe0ff" }}>QUANTUM</span> BISA
          <br />
          SANGAT CEPAT?
        </h1>
        <div style={{ width: 96, height: 4, margin: "26px auto", borderRadius: 4, background: "linear-gradient(90deg,#5fe0ff,#b39dff)" }} />
        <div style={{ color: "#9fb8d6", fontSize: 23, letterSpacing: 3 }}>DARI BIT HINGGA QUBIT</div>
      </div>
    </SceneFrame>
  );
};

const Scene02: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const bitReveal = interpolate(frame, [14, 52], [0, 1], { easing: ease, ...clamp });
  const qubitReveal = interpolate(frame, [192, 236], [0, 1], { easing: ease, ...clamp });
  const superReveal = interpolate(frame, [300, 348], [0, 1], { easing: ease, ...clamp });
  const digit = Math.floor(frame / 15) % 2;
  const squash = 0.16 + 0.84 * Math.abs(Math.sin(((frame % 15) / 15) * Math.PI));
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.5}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g opacity={bitReveal} transform={`translate(0 ${interpolate(bitReveal, [0, 1], [24, 0], clamp)})`}>
          <rect x={170} y={470} width={740} height={370} rx={26} fill="rgba(9,16,32,.78)" stroke="rgba(126,168,220,.42)" strokeWidth="2" />
          <rect x={228} y={545} width={224} height={220} rx={22} fill="#0d1730" stroke="#5f88bb" strokeWidth="3" />
          <g transform={`translate(340 660) scale(1 ${squash}) translate(-340 -660)`}>
            <text x={340} y={716} textAnchor="middle" fontSize={156} fontWeight={800} fill="#dcecff">
              {digit}
            </text>
          </g>
          <circle cx={340} cy={805} r={7} fill="#7fb6ee" opacity={0.8} />
        </g>
        <g opacity={bitReveal}>
          <path d={`M140 930 H940`} stroke="#3a5f8f" strokeWidth="2" strokeDasharray="10 14" opacity={0.55} />
          <circle cx={540} cy={930} r={26} fill="#070d1d" stroke="#4d7ab0" strokeWidth="2" />
          <text x={540} y={938} textAnchor="middle" fontSize={20} fontWeight={800} fill="#9fc3e8">
            VS
          </text>
        </g>
        <g opacity={qubitReveal} transform={`translate(0 ${interpolate(qubitReveal, [0, 1], [24, 0], clamp)})`}>
          <rect x={170} y={1000} width={740} height={440} rx={26} fill="rgba(9,16,32,.78)" stroke="rgba(111,224,255,.45)" strokeWidth="2" />
          <QubitSphere x={540} y={1235} r={116} frame={frame} id="bit02" tilt={-12} glow={0.7 + superReveal * 0.6} />
          <g opacity={superReveal}>
            <rect x={250} y={1356} width={580} height={60} rx={16} fill="rgba(24,60,92,.55)" stroke="rgba(111,224,255,.55)" strokeWidth="2" />
            <text x={540} y={1396} textAnchor="middle" fontSize={30} fontWeight={800} letterSpacing={3} fill="#8ee7ff">
              NOL + SATU SEKALIGUS
            </text>
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", top: 214, left: 76, right: 76 }}>
        <div style={eyebrow}>02 / DASAR INFORMASI KUANTUM</div>
        <h2 style={heading}>
          Bit <span style={{ color: "#8aa8c8" }}>vs</span> <span style={{ color: "#5fe0ff" }}>qubit</span>
        </h2>
      </div>
      <div style={{ position: "absolute", left: 508, top: 556, opacity: bitReveal }}>
        <div style={{ fontSize: 62, fontWeight: 850, color: "#cfe2f7", letterSpacing: -1 }}>BIT</div>
        <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: 2, color: "#93aecb", marginTop: 10 }}>NOL ATAU SATU</div>
      </div>
      <div style={{ position: "absolute", left: 232, top: 1030, opacity: qubitReveal }}>
        <div style={{ fontSize: 56, fontWeight: 850, color: "#8ee7ff", letterSpacing: -1 }}>QUBIT</div>
        <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: 2, color: "#9fd7ef", marginTop: 10 }}>SUPERPOSISI</div>
      </div>
      <div style={{ position: "absolute", bottom: 396, left: 90, right: 90, textAlign: "center", opacity: superReveal, color: "#a9c1da", fontSize: 26, lineHeight: 1.4 }}>
        Bit menyimpan satu nilai. Qubit hidup di ruang kemungkinan — <span style={{ color: "#6fe0ff" }}>0 dan 1 sekaligus.</span>
      </div>
    </SceneFrame>
  );
};

const Scene03: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const focus = interpolate(frame, [150, 260], [0, 1], { easing: ease, ...clamp });
  const peakTag = interpolate(frame, [262, 302], [0, 1], { easing: ease, ...clamp });
  const chipReveal = interpolate(frame, [318, 362], [0, 1], { easing: ease, ...clamp });
  const tagReveal = interpolate(frame, [30, 76], [0, 1], { easing: ease, ...clamp });
  const baseline = 1060;
  const bars = Array.from({ length: 9 }, (_, i) => {
    const t = frame / 30;
    const wave = Math.sin(t * 2.2 + i * 0.95) * 0.55 + Math.sin(t * 1.35 - i * 0.6) * 0.45;
    const sign = i % 2 === 0 ? 1 : -1;
    const isSolution = i === 4;
    const base = 52 + Math.abs(wave) * 96;
    const mag = isSolution ? base + focus * 300 : Math.max(16, base * (1 - focus * 0.74));
    return { x: 210 + i * 82, sign, mag, isSolution };
  });
  const solution = bars[4];
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.55}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <line x1={140} y1={baseline} x2={940} y2={baseline} stroke="#41658f" strokeWidth="2" opacity={0.7} />
        {bars.map((bar, i) => {
          const y = bar.sign === 1 ? baseline - bar.mag : baseline;
          return (
            <g key={i}>
              <rect
                x={bar.x}
                y={y}
                width={48}
                height={bar.mag}
                rx={7}
                fill={bar.isSolution ? "url(#q-peak)" : bar.sign === 1 ? "#2f9dff" : "#8b6cf0"}
                opacity={bar.isSolution ? 1 : 0.85}
              />
              {bar.isSolution && (
                <rect x={bar.x - 5} y={y - 5} width={58} height={bar.mag + 10} rx={11} fill="none" stroke="#9ff0ff" strokeWidth={2.5} opacity={0.4 + focus * 0.6} />
              )}
            </g>
          );
        })}
        <defs>
          <linearGradient id="q-peak" x1="0" y1="1" x2="0" y2="0">
            <stop stopColor="#1f7fd6" />
            <stop offset="1" stopColor="#8ff2ff" />
          </linearGradient>
        </defs>
        <path d={`M168 772 C200 850 206 950 216 1030`} fill="none" stroke="#6fe0ff" strokeWidth="2" opacity={tagReveal} />
        <circle cx={216} cy={1030} r={5} fill="#9ff0ff" opacity={tagReveal} />
        <path d={`M912 900 C890 946 882 990 874 1030`} fill="none" stroke="#b39dff" strokeWidth="2" opacity={tagReveal} />
        <circle cx={874} cy={1030} r={5} fill="#cfc2ff" opacity={tagReveal} />
        <g opacity={focus}>
          <circle cx={solution.x + 24} cy={baseline - solution.mag - 44} r={7} fill="#9ff0ff" />
          <circle cx={solution.x + 24} cy={baseline - solution.mag - 44} r={15} fill="none" stroke="#9ff0ff" strokeWidth="2" opacity={0.5} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 214, left: 76, right: 76 }}>
        <div style={eyebrow}>03 / DI BALIK SUPERPOSISI</div>
        <h2 style={heading}>
          Amplitudo,
          <br />
          <span style={{ color: "#5fe0ff" }}>bukan coba-coba</span>
        </h2>
      </div>
      <div style={{ ...callout, left: 74, top: 726, opacity: tagReveal, borderColor: "rgba(111,224,255,.45)" }}>
        <span style={{ ...dot, background: "#6fe0ff" }} />
        AMPLITUDO
      </div>
      <div style={{ ...callout, right: 64, top: 840, opacity: tagReveal, borderColor: "rgba(179,157,255,.45)" }}>
        <span style={{ ...dot, background: "#b39dff" }} />
        OPERASI KUANTUM
      </div>
      <div
        style={{
          position: "absolute",
          top: baseline - solution.mag - 122,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: peakTag,
        }}
      >
        <div style={{ padding: "12px 22px", borderRadius: 13, background: "rgba(10,32,52,.85)", border: "1px solid rgba(143,242,255,.55)", color: "#9ff0ff", fontSize: 23, fontWeight: 800, letterSpacing: 2 }}>
          PUNCAK PROBABILITAS
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1268,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: chipReveal,
        }}
      >
        <div style={{ padding: "16px 28px", borderRadius: 15, background: "rgba(12,18,35,.85)", border: "1px solid rgba(255,255,255,.14)", color: "#cbd8e6", fontSize: 26, letterSpacing: 1.5 }}>
          MATEMATIKA <span style={{ color: "#ff9d6b" }}>+</span> FISIKA QUANTUM
        </div>
      </div>
    </SceneFrame>
  );
};

const Scene04: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const linkReveal = interpolate(frame, [93, 150], [0, 1], { easing: ease, ...clamp });
  const noteReveal = interpolate(frame, [180, 224], [0, 1], { easing: ease, ...clamp });
  const state = Math.floor(frame / 48) % 2 === 0 ? "A" : "B";
  const syncPulse = 0.55 + 0.45 * Math.sin(frame / 16);
  const particles = [0, 1, 2].map((i) => {
    const t = (frame * 0.012 + i / 3) % 1;
    return { x: 300 + t * 480, y: 950 + Math.sin(t * Math.PI * 4 + frame / 10) * 22, o: Math.sin(t * Math.PI) };
  });
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.6}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g opacity={0.4 * linkReveal}>
          <path d={`M438 950 H642`} stroke="#5b7ba6" strokeWidth="2" strokeDasharray="6 12" />
        </g>
        <g opacity={linkReveal} fill="none" strokeLinecap="round">
          <path
            d={`M300 950 C400 ${918 + Math.sin(frame / 14) * 8} 480 ${982 - Math.sin(frame / 14) * 8} 540 950 C600 ${918 + Math.sin(frame / 14 + 2) * 8} 680 ${982 - Math.sin(frame / 14 + 2) * 8} 780 950`}
            stroke="#6fe0ff"
            strokeWidth={4}
            opacity={0.75 + syncPulse * 0.25}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - linkReveal}
          />
          <path
            d={`M300 950 C400 ${982 - Math.sin(frame / 14) * 8} 480 ${918 + Math.sin(frame / 14) * 8} 540 950 C600 ${982 - Math.sin(frame / 14 + 2) * 8} 680 ${918 + Math.sin(frame / 14 + 2) * 8} 780 950`}
            stroke="#b39dff"
            strokeWidth={2.5}
            opacity={0.6 + syncPulse * 0.2}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - linkReveal}
          />
        </g>
        <g opacity={linkReveal}>
          {particles.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={6} fill="#d9f6ff" opacity={p.o * 0.95} />
          ))}
        </g>
        <QubitSphere x={300} y={950} r={134} frame={frame} id="ent-l" tilt={-10} glow={0.7 + syncPulse * 0.4} />
        <QubitSphere x={780} y={950} r={134} frame={frame} id="ent-r" tilt={10} glow={0.7 + syncPulse * 0.4} hue="violet" />
        <g opacity={linkReveal}>
          <circle cx={300} cy={950} r={168} fill="none" stroke="#6fe0ff" strokeWidth="1.5" strokeDasharray="4 16" opacity={0.4} />
          <circle cx={780} cy={950} r={168} fill="none" stroke="#b39dff" strokeWidth="1.5" strokeDasharray="4 16" opacity={0.4} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 214, left: 76, right: 76 }}>
        <div style={eyebrow}>04 / QUANTUM ENTANGLEMENT</div>
        <h2 style={heading}>
          Terpisah jauh,
          <br />
          <span style={{ color: "#5fe0ff" }}>korelasi tetap kuat</span>
        </h2>
      </div>
      <div
        style={{
          position: "absolute",
          top: 726,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: linkReveal,
        }}
      >
        <div style={{ padding: "13px 24px", borderRadius: 14, background: "rgba(9,20,38,.85)", border: "1px solid rgba(111,224,255,.4)", color: "#bfe9ff", fontSize: 23, fontWeight: 700, letterSpacing: 2 }}>
          KORELASI TANPA JARAK
        </div>
      </div>
      <div style={{ position: "absolute", left: 172, top: 1148, opacity: linkReveal, textAlign: "center", width: 256 }}>
        <div style={{ padding: "12px 0", borderRadius: 13, background: "rgba(10,26,44,.85)", border: "1px solid rgba(111,224,255,.45)", color: "#8ee7ff", fontSize: 26, fontWeight: 800, letterSpacing: 3 }}>
          STATUS {state}
        </div>
      </div>
      <div style={{ position: "absolute", left: 652, top: 1148, opacity: linkReveal, textAlign: "center", width: 256 }}>
        <div style={{ padding: "12px 0", borderRadius: 13, background: "rgba(22,16,44,.85)", border: "1px solid rgba(179,157,255,.45)", color: "#c3b1ff", fontSize: 26, fontWeight: 800, letterSpacing: 3 }}>
          STATUS {state}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1272,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: noteReveal,
          color: "#96abc4",
          fontSize: 24,
          letterSpacing: 1,
        }}
      >
        Korelasi kuat — <span style={{ color: "#ffb07c" }}>bukan pesan instan.</span>
      </div>
    </SceneFrame>
  );
};

const Scene05: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const stamp = interpolate(frame, [84, 118], [0, 1], { easing: pop, ...clamp });
  const legend = interpolate(frame, [96, 140], [0, 1], { ...clamp });
  const chipReveal = interpolate(frame, [294, 342], [0, 1], { easing: ease, ...clamp });
  const rows = [
    { label: "SIMULASI MOLEKUL", q: 0.88, c: 0.4, verdict: "QUANTUM UNGGUL", win: "q" },
    { label: "MASALAH MATEMATIKA KHUSUS", q: 0.78, c: 0.36, verdict: "QUANTUM UNGGUL", win: "q" },
    { label: "MASALAH UMUM SEHARI-HARI", q: 0.3, c: 0.9, verdict: "BIASA LEBIH PRAKTIS", win: "c" },
  ];
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.45}>
      <div style={{ position: "absolute", top: 214, left: 76, right: 76 }}>
        <div style={eyebrow}>05 / BATAS KEUNGGULAN</div>
        <h2 style={heading}>
          Selalu <span style={{ color: "#5fe0ff" }}>lebih cepat</span>?
        </h2>
      </div>
      <div
        style={{
          position: "absolute",
          top: 404,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: Math.min(1, stamp * 1.4),
          transform: `scale(${0.7 + stamp * 0.35}) rotate(-6deg)`,
        }}
      >
        <div
          style={{
            border: "4px solid #ff8a9a",
            color: "#ffb3bd",
            background: "rgba(46,10,24,.72)",
            borderRadius: 18,
            padding: "16px 36px",
            fontSize: 46,
            fontWeight: 850,
            letterSpacing: 2,
            textShadow: "0 4px 22px rgba(0,0,0,.6)",
          }}
        >
          TERNYATA TIDAK!
        </div>
      </div>
      <div style={{ position: "absolute", top: 576, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, opacity: legend }}>
        <span style={{ color: "#6fe0ff", fontSize: 22, fontWeight: 800, letterSpacing: 2 }}>■ QUANTUM</span>
        <span style={{ color: "#8296b3", fontSize: 22, fontWeight: 800, letterSpacing: 2 }}>■ KOMPUTER BIASA</span>
      </div>
      {rows.map((row, i) => {
        const rv = interpolate(frame, [105 + i * 38, 155 + i * 38], [0, 1], { easing: ease, ...clamp });
        return (
          <div
            key={row.label}
            style={{
              position: "absolute",
              left: 96,
              right: 96,
              top: 636 + i * 172,
              opacity: rv,
              transform: `translateY(${(1 - rv) * 22}px)`,
            }}
          >
            <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: 2, color: "#b9cbe0" }}>{row.label}</div>
            <div style={{ marginTop: 14, height: 26, borderRadius: 13, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
              <div style={{ width: `${row.q * rv * 100}%`, height: "100%", background: "linear-gradient(90deg,#2fb9e8,#6fe0ff)" }} />
            </div>
            <div style={{ marginTop: 12, height: 26, borderRadius: 13, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
              <div style={{ width: `${row.c * rv * 100}%`, height: "100%", background: "linear-gradient(90deg,#5a6b85,#8296b3)" }} />
            </div>
            <div style={{ marginTop: 10, fontSize: 21, fontWeight: 700, letterSpacing: 1.8, color: row.win === "q" ? "#6fe0ff" : "#9fb4cc" }}>
              {row.verdict}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          top: 1176,
          opacity: chipReveal,
          transform: `translateY(${(1 - chipReveal) * 18}px)`,
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "18px 26px",
          borderRadius: 16,
          background: "rgba(38,28,10,.55)",
          border: "1px solid rgba(255,180,84,.45)",
        }}
      >
        <span style={{ fontSize: 34 }}>⚠</span>
        <div>
          <div style={{ color: "#ffcf8e", fontSize: 27, fontWeight: 800, letterSpacing: 1.5 }}>GANGGUAN LINGKUNGAN</div>
          <div style={{ color: "#c9b795", fontSize: 21, marginTop: 4 }}>Noise mengacaukan keadaan qubit.</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          top: 1300,
          opacity: chipReveal,
          transform: `translateY(${(1 - chipReveal) * 18}px)`,
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "18px 26px",
          borderRadius: 16,
          background: "rgba(42,14,24,.55)",
          border: "1px solid rgba(255,122,138,.45)",
        }}
      >
        <span style={{ fontSize: 34 }}>✕</span>
        <div>
          <div style={{ color: "#ff9daa", fontSize: 27, fontWeight: 800, letterSpacing: 1.5 }}>KESALAHAN PERHITUNGAN</div>
          <div style={{ color: "#c8a2ab", fontSize: 21, marginTop: 4 }}>Error operasi menumpuk saat komputasi.</div>
        </div>
      </div>
    </SceneFrame>
  );
};

const Scene06: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const pull = interpolate(frame, [0, 315], [1, 0.5], { easing: Easing.inOut(Easing.cubic), ...clamp });
  const eyebrowRv = interpolate(frame, [18, 52], [0, 1], { easing: ease, ...clamp });
  const line1 = interpolate(frame, [30, 74], [0, 1], { easing: ease, ...clamp });
  const line2 = interpolate(frame, [96, 142], [0, 1], { easing: ease, ...clamp });
  const finale = interpolate(frame, [228, 276], [0, 1], { easing: ease, ...clamp });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 24);
  return (
    <SceneFrame localFrame={frame} duration={duration} glow={0.6}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <QubitSphere x={540} y={1240} r={270} frame={frame} id="final" scale={pull} tilt={-16} glow={0.75 + pulse * 0.35} />
        <g fill="none" stroke="#4fb9ff" opacity={0.12 + pulse * 0.08}>
          <ellipse cx={540} cy={1240} rx={330 * pull} ry={112 * pull} strokeWidth={2} transform="rotate(-16 540 1240)" />
          <ellipse cx={540} cy={1240} rx={430 * pull} ry={150 * pull} strokeWidth={1.4} strokeDasharray="3 18" transform="rotate(-16 540 1240)" />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 300, left: 70, right: 70, textAlign: "center", opacity: eyebrowRv }}>
        <div style={eyebrow}>06 / PERMULAAN, BUKAN AKHIR</div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 368,
          left: 70,
          right: 70,
          textAlign: "center",
          opacity: line1,
          transform: `translateY(${interpolate(line1, [0, 1], [26, 0], clamp)}px)`,
        }}
      >
        <h2 style={{ ...heading, margin: 0, fontSize: 64 }}>
          BUKAN SEKADAR
          <br />
          <span style={{ color: "#5fe0ff" }}>LEBIH CEPAT</span>
        </h2>
      </div>
      <div
        style={{
          position: "absolute",
          top: 576,
          left: 130,
          right: 130,
          textAlign: "center",
          opacity: line2,
          color: "#a9bfd8",
          fontSize: 27,
          lineHeight: 1.45,
          letterSpacing: 1.5,
          transform: `translateY(${interpolate(line2, [0, 1], [20, 0], clamp)}px)`,
        }}
      >
        IA MEMBUKA CARA BARU MEMECAHKAN MASALAH YANG SEBELUMNYA SANGAT SULIT
      </div>
      <div
        style={{
          position: "absolute",
          top: 726,
          left: 60,
          right: 60,
          textAlign: "center",
          opacity: finale,
          transform: `translateY(${interpolate(finale, [0, 1], [30, 0], clamp)}px)`,
        }}
      >
        <div
          style={{
            fontSize: 47,
            fontWeight: 850,
            lineHeight: 1.28,
            letterSpacing: 1,
            background: "linear-gradient(100deg,#7ee7ff 8%,#b9a4ff 52%,#ffb27c 95%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            textShadow: "0 6px 34px rgba(0,0,0,.55)",
          }}
        >
          MUNGKIN INI BARU
          <br />
          PERMULAAN REVOLUSI
          <br />
          KOMPUTASI BERIKUTNYA.
        </div>
        <div style={{ margin: "28px auto 0", width: 120, height: 4, borderRadius: 4, background: "linear-gradient(90deg,#5fe0ff,#b39dff,#ffb27c)" }} />
      </div>
    </SceneFrame>
  );
};

const scenes = [Scene01, Scene02, Scene03, Scene04, Scene05, Scene06] as const;

const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const cue = voiceLines.find((line) => time >= line.start && time < line.end);
  if (!cue) return null;
  const fadeIn = interpolate(time, [cue.start, cue.start + 0.12], [0, 1], { ...clamp });
  const fadeOut = interpolate(time, [cue.end - 0.12, cue.end], [1, 0], { ...clamp });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 230, display: "flex", justifyContent: "center", opacity: fadeIn * fadeOut, zIndex: 20 }}>
      <div
        style={{
          maxWidth: 930,
          padding: "21px 28px",
          borderRadius: 19,
          background: "rgba(3,7,16,.82)",
          border: "1px solid rgba(173,207,235,.23)",
          boxShadow: "0 12px 44px rgba(0,0,0,.28)",
          color: "#f5f3ef",
          textAlign: "center",
          fontSize: 37,
          fontWeight: 500,
          lineHeight: 1.35,
          letterSpacing: 0.1,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

const eyebrow: React.CSSProperties = {
  color: "#9dc7e5",
  fontSize: 20,
  fontWeight: 700,
  letterSpacing: 4,
  textTransform: "uppercase",
};
const titleStyle: React.CSSProperties = {
  color: "#f2f0ed",
  fontWeight: 850,
  letterSpacing: -2,
  textShadow: "0 7px 38px rgba(0,0,0,.7)",
};
const heading: React.CSSProperties = {
  color: "#f0efed",
  fontSize: 64,
  fontWeight: 800,
  lineHeight: 1.13,
  letterSpacing: -1.5,
  margin: "20px 0 0",
  textShadow: "0 5px 24px rgba(0,0,0,.72)",
};
const callout: React.CSSProperties = {
  position: "absolute",
  padding: "17px 20px",
  borderRadius: 14,
  background: "rgba(7,13,25,.82)",
  border: "1px solid rgba(255,255,255,.2)",
  color: "#eaf1f7",
  fontSize: 22,
  letterSpacing: 1.5,
  display: "flex",
  alignItems: "center",
  gap: 11,
};
const dot: React.CSSProperties = {
  display: "inline-block",
  width: 9,
  height: 9,
  borderRadius: "50%",
  boxShadow: "0 0 14px currentColor",
};

export const QuantumSpeedVideo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#03050b",
        color: "#edf0f5",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      {scenes.map((Scene, i) => {
        const start = Math.round(visualStarts[i] * FPS);
        const end = Math.round(sceneEnds[i] * FPS);
        return (
          <Sequence key={i} from={start} durationInFrames={end - start} premountFor={Math.round(0.6 * FPS)}>
            <Scene duration={end - start} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("audio/music/black-hole-score.wav")} volume={0.13} />
      {voiceCues.map((cue) => (
        <Sequence key={cue.file} from={Math.round(cue.from * FPS)}>
          <Audio src={staticFile(`audio/quantum-voice/${cue.file}`)} volume={0.95} />
        </Sequence>
      ))}
      <Sequence from={Math.round(0.1 * FPS)}>
        <Audio src={staticFile("audio/sfx/black-hole/riser.ogg")} volume={0.14} />
      </Sequence>
      <Sequence from={Math.round(0.2 * FPS)}>
        <Audio src={staticFile("audio/sfx/black-hole/impact.ogg")} volume={0.22} />
      </Sequence>
      {[10, 28, 45, 64.5].map((s) => (
        <Sequence key={s} from={Math.round(s * FPS)}>
          <Audio src={staticFile("audio/sfx/black-hole/transition.ogg")} volume={0.1} />
        </Sequence>
      ))}
      <Sequence from={Math.round(67.3 * FPS)}>
        <Audio src={staticFile("audio/sfx/black-hole/impact.ogg")} volume={0.13} />
      </Sequence>
      <Sequence from={Math.round(79.5 * FPS)}>
        <Audio src={staticFile("audio/sfx/black-hole/whoosh.ogg")} volume={0.16} />
      </Sequence>
      <Sequence from={Math.round(86.5 * FPS)}>
        <Audio src={staticFile("audio/sfx/black-hole/riser.ogg")} volume={0.1} />
      </Sequence>
      <Subtitle />
      <div
        style={{
          position: "absolute",
          top: 74,
          left: 76,
          right: 76,
          display: "flex",
          justifyContent: "space-between",
          color: "rgba(203,221,240,.54)",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 2,
          zIndex: 21,
        }}
      >
        <span>QUANTUM 101</span>
        <span>KOMPUTER QUANTUM · 01—06</span>
      </div>
      <div style={{ position: "absolute", left: 77, right: 77, bottom: 112, height: 2, background: "rgba(173,202,229,.14)", zIndex: 21 }}>
        <div
          style={{
            width: `${(frame / (DURATION * FPS)) * 100}%`,
            height: "100%",
            background: "linear-gradient(90deg,#5fe0ff,#b39dff,#ff995a)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
