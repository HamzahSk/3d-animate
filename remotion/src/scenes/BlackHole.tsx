import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const W = 1080;
const H = 1920;
const FPS = 30;
const DURATION = 90;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const voiceCues = [
  { file: "scene-01-hook.mp3", from: 0.4 },
  { file: "scene-02-definition.mp3", from: 11.9 },
  { file: "scene-03-approach.mp3", from: 20.75 },
  { file: "scene-04-spaghettification.mp3", from: 35.35 },
  { file: "scene-05-horizon.mp3", from: 50.4 },
  { file: "scene-06-mystery.mp3", from: 68.3 },
];

const visualStarts = [0, 11.0, 20.25, 34.5, 49.9, 67.8];
const voiceLines = [
  { start: 0.4, end: 4.1, text: "Bayangkan kamu sedang melayang di luar angkasa…" },
  { start: 4.1, end: 7.5, text: "Lalu sebuah objek hitam raksasa menarikmu ke arahnya." },
  { start: 7.5, end: 11.63, text: "Kamu mendekati salah satu objek paling misterius di alam semesta: black hole." },

  { start: 11.9, end: 16.2, text: "Black hole adalah wilayah dengan gravitasi begitu kuat, bahkan cahaya tak bisa lolos." },
  { start: 16.2, end: 20.35, text: "Batas yang disebut event horizon menjadi titik tanpa jalan kembali." },

  { start: 20.75, end: 24.55, text: "Semakin dekat kamu, semakin kuat pengaruh gravitasinya." },
  { start: 24.55, end: 29.2, text: "Cahaya dari belakang black hole dibelokkan, bahkan dapat membentuk cincin terang." },
  { start: 29.2, end: 34.96, text: "Bintang tampak melengkung dan berlipat: black hole membengkokkan ruang-waktu." },

  { start: 35.35, end: 37.65, text: "Ada fenomena bernama spaghettification." },
  { start: 37.65, end: 40.8, text: "Bagian tubuh yang dekat ditarik lebih kuat daripada bagian yang jauh." },
  { start: 40.8, end: 44.6, text: "Gaya pasang surut meregangkan tubuh ke arah jatuhnya." },
  { start: 44.6, end: 50.02, text: "Lubang hitam kecil bisa merobekmu sebelum horizon; yang supermasif dapat berbeda." },

  { start: 50.4, end: 54.6, text: "Saat melewati event horizon, tak ada lintasan yang membawa kita keluar." },
  { start: 54.6, end: 56.35, text: "Bahkan cahaya pun tak bisa kembali." },
  { start: 56.35, end: 60.4, text: "Dari jauh, cahayamu makin redup, memerah, lalu tak terdeteksi." },
  { start: 60.4, end: 67.9, text: "Kamu melintasi horizon dalam waktu terbatas; pengalaman bergantung pada ukuran black hole." },

  { start: 68.3, end: 71.3, text: "Lalu apa yang terjadi jauh di dalam?" },
  { start: 71.3, end: 77.6, text: "Relativitas umum memprediksi singularitas, tetapi pengalaman di dalamnya belum kita ketahui." },
  { start: 77.6, end: 81.7, text: "Relativitas dan fisika kuantum belum menyatu dalam teori teruji." },
  { start: 81.7, end: 84.75, text: "Jawaban jujurnya: kita belum tahu. Semesta masih menyimpan misteri." },
];

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Space: React.FC<{ frame: number; warmth?: number; pull?: number }> = ({ frame, warmth = 0, pull = 0 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 44%, #111c32 0%, #070c1b 48%, #02040b 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${68 - pull * 13}% ${33 + warmth * 6}%, rgba(40,96,157,${0.17 + warmth * 0.1}) 0%, transparent 43%), radial-gradient(ellipse at 22% 68%, rgba(111,45,127,${0.12 + warmth * .06}) 0%, transparent 35%)` }} />
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="nebula-cloud"><stop stopColor="#5f47aa" stopOpacity=".3"/><stop offset="1" stopColor="#30275e" stopOpacity="0"/></radialGradient>
        <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#60bfff" stopOpacity="0"/><stop offset=".5" stopColor="#96d9ff" stopOpacity=".8"/><stop offset="1" stopColor="#60bfff" stopOpacity="0"/></linearGradient>
      </defs>
      <ellipse cx="870" cy="560" rx="410" ry="560" fill="url(#nebula-cloud)" opacity=".5" />
      <g opacity=".82">
        {Array.from({ length: 150 }, (_, i) => {
          const x = seeded(i + 1) * W;
          const y = seeded(i + 191) * H;
          const r = .65 + seeded(i + 423) * 2.25;
          const twinkle = .28 + .52 * ((Math.sin(frame / (13 + i % 27) + i) + 1) / 2);
          const cool = i % 5 === 0;
          return <circle key={i} cx={x} cy={y} r={r} fill={cool ? "#9ccaff" : "#f0e7d6"} opacity={twinkle} />;
        })}
      </g>
      <g opacity={pull * .66}>
        {Array.from({ length: 24 }, (_, i) => {
          const a = i * 15;
          const radius = 390 + (i % 5) * 40;
          const x = 540 + Math.cos(a * Math.PI / 180) * radius;
          const y = 820 + Math.sin(a * Math.PI / 180) * radius * 1.15;
          return <path key={i} d={`M${x} ${y} Q540 820 ${540 + (x - 540) * .64} ${820 + (y - 820) * .64}`} stroke="url(#streak)" strokeWidth={i % 4 === 0 ? 2.2 : 1} fill="none" opacity=".48" />;
        })}
      </g>
    </svg>
  </AbsoluteFill>
);

const BlackHole: React.FC<{
  x: number; y: number; r: number; frame: number; id: string;
  scale?: number; tilt?: number; ring?: boolean; glow?: number; spin?: number;
}> = ({ x, y, r, frame, id, scale = 1, tilt = -13, ring = false, glow = 1, spin = 1 }) => {
  const rotate = Math.sin(frame / 115) * 2.5 * spin;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={`${id}-shadow`}><stop stopColor="#000"/><stop offset=".68" stopColor="#000"/><stop offset=".82" stopColor="#05040d"/><stop offset=".94" stopColor="#1d1034" stopOpacity=".82"/><stop offset="1" stopColor="#1b1734" stopOpacity="0"/></radialGradient>
        <linearGradient id={`${id}-disk`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#ff7a25" stopOpacity=".25"/><stop offset=".22" stopColor="#ffd18c"/><stop offset=".42" stopColor="#ff6a27"/><stop offset=".61" stopColor="#75caff"/><stop offset=".78" stopColor="#b0a4ff"/><stop offset="1" stopColor="#fa7437" stopOpacity=".24"/></linearGradient>
        <linearGradient id={`${id}-hot`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff0c0"/><stop offset=".28" stopColor="#ffaf4e"/><stop offset=".7" stopColor="#ee5728"/><stop offset="1" stopColor="#5d45a8" stopOpacity=".1"/></linearGradient>
        <filter id={`${id}-blur`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={r * .105} /></filter>
        <filter id={`${id}-soft`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={r * .035} /></filter>
      </defs>
      <circle r={r * 1.85} fill={`url(#${id}-shadow)`} opacity={glow * .82} />
      <g transform={`rotate(${tilt + rotate})`}>
        <ellipse rx={r * 1.75} ry={r * .50} fill="none" stroke={`url(#${id}-disk)`} strokeWidth={r * .32} opacity=".35" filter={`url(#${id}-blur)`} />
        <ellipse rx={r * 1.55} ry={r * .43} fill="none" stroke={`url(#${id}-disk)`} strokeWidth={r * .20} opacity=".84" />
        <ellipse rx={r * 1.38} ry={r * .36} fill="none" stroke={`url(#${id}-hot)`} strokeWidth={r * .09} opacity=".93" />
        <ellipse rx={r * 1.67} ry={r * .47} fill="none" stroke={`url(#${id}-disk)`} strokeWidth={r * .016} strokeDasharray={`${r * .24} ${r * .09}`} opacity=".92" transform={`rotate(${frame * .24 * spin})`} />
        <ellipse rx={r * .98} ry={r * .25} fill="none" stroke="#b7caff" strokeWidth={r * .035} opacity=".54" />
      </g>
      <circle r={r * .91} fill="#020207" />
      <circle r={r * .91} fill={`url(#${id}-shadow)`} opacity=".57" />
      <circle r={r * .805} fill="none" stroke="#f9d79e" strokeWidth={Math.max(2, r * .025)} opacity={.84 * glow} filter={`url(#${id}-soft)`} />
      <circle r={r * .79} fill="none" stroke="#ffba65" strokeWidth={Math.max(1.5, r * .009)} opacity={.68 * glow} />
      {ring && <>
        <circle r={r * 1.02} fill="none" stroke="#ffe2ae" strokeWidth={Math.max(2, r * .018)} opacity=".95" />
        <circle r={r * 1.12} fill="none" stroke="#61bfff" strokeWidth={Math.max(1, r * .006)} opacity=".52" strokeDasharray={`${r * .18} ${r * .055}`} />
      </>}
      {/* front edge of the hot disk catches the lensing glow */}
      <g transform={`rotate(${tilt + rotate})`}>
        <path d={`M${-r * 1.4} ${r * .13} A${r * 1.42} ${r * .40} 0 0 0 ${r * 1.4} ${r * .13}`} fill="none" stroke={`url(#${id}-hot)`} strokeWidth={r * .075} opacity=".98" />
        <path d={`M${-r * 1.52} ${r * .22} A${r * 1.57} ${r * .44} 0 0 0 ${r * 1.52} ${r * .22}`} fill="none" stroke="#6ac8ff" strokeWidth={r * .018} opacity=".8" />
      </g>
    </g>
  );
};

const SceneFrame: React.FC<{ children: React.ReactNode; localFrame: number; duration: number; warmth?: number }> = ({ children, localFrame, duration, warmth = .4 }) => {
  const fade = Math.min(
    interpolate(localFrame, [0, 18], [0, 1], { ...clamp }),
    interpolate(localFrame, [duration - 18, duration], [1, 0], { ...clamp }),
  );
  return <AbsoluteFill style={{ opacity: fade }}><Space frame={localFrame} warmth={warmth} />{children}</AbsoluteFill>;
};

const Scene01: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 325], [.48, 1.13], { easing: Easing.inOut(Easing.quad), ...clamp });
  const title = interpolate(frame, [16, 55], [0, 1], { easing: ease, ...clamp });
  const pulse = .72 + .28 * Math.sin(frame / 11);
  return <SceneFrame localFrame={frame} duration={duration} warmth={.72}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <BlackHole x={540} y={858} r={267} frame={frame} id="hook" scale={zoom} tilt={-16} />
      <ellipse cx="540" cy="858" rx={352 + frame * .19} ry={20 + frame * .05} fill="none" stroke="#6dcfff" strokeWidth="2" opacity={.16 * pulse} />
      <g fill="#ffd99e" opacity=".68">{Array.from({ length: 9 }, (_, i) => {
        const a = frame * .024 + i * Math.PI * 2 / 9;
        return <circle key={i} cx={540 + Math.cos(a) * (390 + (i % 3) * 50)} cy={858 + Math.sin(a) * (245 + (i % 2) * 40)} r={2 + i % 2} />;
      })}</g>
    </svg>
    <div style={{ position: "absolute", top: 205, left: 78, right: 78, textAlign: "center", opacity: title, transform: `translateY(${interpolate(title, [0, 1], [34, 0], clamp)}px)` }}>
      <div style={eyebrow}>SEBUAH PERJALANAN MENUJU YANG TAK DIKENAL</div>
      <h1 style={{ ...titleStyle, marginTop: 28, fontSize: 76, lineHeight: 1.08 }}>APA YANG TERJADI<br/>JIKA KITA JATUH<br/><span style={{ color: "#ffa958" }}>KE BLACK HOLE?</span></h1>
      <div style={{ width: 92, height: 4, margin: "26px auto", borderRadius: 4, background: "linear-gradient(90deg,#8ecfff,#ff8c45)" }} />
    </div>
  </SceneFrame>;
};

const Scene02: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [8, 46], [0, 1], { easing: ease, ...clamp });
  const orbit = frame * .035;
  return <SceneFrame localFrame={frame} duration={duration} warmth={.46}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <BlackHole x={540} y={906} r={208} frame={frame} id="definition" scale={.84 + .045 * Math.sin(frame / 34)} ring />
      {[1, 1.4, 1.9].map((m, i) => <ellipse key={i} cx="540" cy="906" rx={208 * m} ry={145 * m} fill="none" stroke={i === 0 ? "#ffab65" : "#7bc8ff"} strokeWidth={i === 0 ? 2.5 : 1.5} strokeDasharray={i === 1 ? "8 18" : "4 19"} opacity={.42 - i * .08} transform={`rotate(${i * 19 + orbit * (i % 2 ? -1 : 1)} 540 906)`} />)}
      {Array.from({ length: 17 }, (_, i) => {
        const a = orbit + i * Math.PI * 2 / 17;
        const radius = 315 + (i % 3) * 48;
        return <circle key={i} cx={540 + Math.cos(a) * radius} cy={906 + Math.sin(a) * radius * .69} r={2.5 + (i % 3) * .7} fill={i % 3 === 0 ? "#ffbf74" : "#7bd5ff"} opacity=".88" />;
      })}
      <path d="M284 799 C367 799 390 832 421 852" fill="none" stroke="#ffb36d" strokeWidth="2" opacity={reveal} />
      <circle cx="421" cy="852" r="5" fill="#ffe0af" opacity={reveal} />
      <path d="M774 1083 C712 1060 692 1035 678 1010" fill="none" stroke="#89d9ff" strokeWidth="2" opacity={reveal} />
      <circle cx="678" cy="1010" r="5" fill="#b5eaff" opacity={reveal} />
    </svg>
    <div style={{ position: "absolute", top: 214, left: 76, right: 76 }}>
      <div style={eyebrow}>02 / BATAS TANPA KEMBALI</div>
      <h2 style={heading}>Apa itu <span style={{ color: "#ffad63" }}>black hole</span>?</h2>
    </div>
    <div style={{ ...callout, left: 68, top: 770, opacity: reveal, borderColor: "rgba(255,177,105,.42)" }}><span style={{ ...dot, background: "#ffb36d" }} />EVENT HORIZON</div>
    <div style={{ ...callout, right: 62, top: 1088, opacity: reveal, borderColor: "rgba(137,217,255,.42)" }}><span style={{ ...dot, background: "#89d9ff" }} />GRAVITASI EKSTREM</div>
    <div style={{ position: "absolute", bottom: 460, left: 84, right: 84, padding: "26px 30px", borderLeft: "3px solid #ff9b53", background: "linear-gradient(90deg,rgba(15,24,43,.88),rgba(15,24,43,.2))", color: "#ccdae9", fontSize: 30, lineHeight: 1.4, opacity: reveal }}>
      HORIZON BUKAN DINDING — melainkan batas kausal: dari dalam, tak ada lintasan yang kembali ke luar.
    </div>
  </SceneFrame>;
};

const Scene03: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 420], [.65, 1.16], { easing: Easing.inOut(Easing.quad), ...clamp });
  const lens = interpolate(frame, [48, 240], [0, 1], { easing: ease, ...clamp });
  return <SceneFrame localFrame={frame} duration={duration} warmth={.75}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(0 ${interpolate(frame, [0, 420], [50, -30], { ...clamp })})`}>
        <BlackHole x={540} y={944} r={267} frame={frame} id="lensing" scale={zoom} tilt={-12} ring />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M110 560 C344 570 356 739 423 815 C475 872 608 879 666 813 C757 710 789 567 1004 541" stroke="#a2dcff" strokeWidth="3" opacity={.48 * lens} />
        <path d="M88 1200 C318 1187 371 1092 416 1043 C474 978 620 982 682 1040 C747 1116 808 1193 1000 1210" stroke="#ffae6c" strokeWidth="2.5" opacity={.42 * lens} />
        <path d="M198 402 C403 422 402 674 471 748" stroke="#8f82ed" strokeWidth="2" opacity={.52 * lens} />
        <path d="M861 389 C670 422 687 645 612 747" stroke="#8f82ed" strokeWidth="2" opacity={.52 * lens} />
      </g>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={180 + i * 210} cy={510 + Math.sin(frame / 20 + i) * 6} r={i % 2 ? 3 : 5} fill="#d7efff" opacity={.8} />)}
      <path d="M220 593 Q340 640 412 801" fill="none" stroke="#c3dcff" strokeWidth="1.5" strokeDasharray="5 12" opacity={lens} />
    </svg>
    <div style={{ position: "absolute", top: 218, left: 76, right: 76 }}><div style={eyebrow}>03 / CAHAYA MENGIKUTI RUANG-WAKTU</div><h2 style={heading}>Gravitasi <span style={{ color: "#7dd3ff" }}>membelokkan cahaya</span></h2></div>
    <div style={{ position: "absolute", top: 505, right: 68, padding: "18px 24px", borderRadius: 16, border: "1px solid rgba(144,201,255,.35)", background: "rgba(7,14,29,.72)", color: "#dcecff", fontSize: 26, letterSpacing: 1.2 }}>LENSA GRAVITASI</div>
    <div style={{ position: "absolute", top: 1290, left: 80, right: 80, display: "flex", gap: 18, alignItems: "flex-start", color: "#c7d8e8", fontSize: 28, lineHeight: 1.45 }}><span style={{ color: "#7fd3ff", fontSize: 36 }}>↗</span><span>Lintasan foton tampak melengkung. Cincin cahaya terbentuk dari cahaya latar yang dibelokkan.</span></div>
  </SceneFrame>;
};

const ForceArrow: React.FC<{ x: number; y: number; length: number; opacity: number; width?: number }> = ({ x, y, length, opacity, width = 5 }) => (
  <g opacity={opacity} stroke="#ff8e74" strokeWidth={width} strokeLinecap="round" fill="none">
    <path d={`M${x} ${y} v${length}`} /><path d={`M${x - 10} ${y + length - 18} l10 18 10 -18`} />
  </g>
);

const HumanSilhouette: React.FC<{ stretch: number; frame: number }> = ({ stretch, frame }) => {
  const sway = Math.sin(frame / 27) * 5;
  return <g transform={`translate(${540 + sway} 575) scale(1 ${stretch})`} fill="#cbd7e6" stroke="#dce9f7" strokeWidth="2">
    <circle cx="0" cy="0" r="34" fill="#d6e0eb" />
    <path d="M-34 55 Q-24 38 0 39 Q24 39 34 55 L43 157 Q42 181 22 184 L18 253 L-18 253 L-22 184 Q-42 181 -43 157Z" />
    <path d="M-34 61 Q-66 72 -69 115 L-80 165 Q-83 180 -69 181 Q-56 181 -53 163 L-38 118Z" />
    <path d="M34 61 Q66 72 69 115 L80 165 Q83 180 69 181 Q56 181 53 163 L38 118Z" />
    <path d="M-18 242 L-22 325 Q-21 342 -4 342 Q8 341 8 326 L10 253Z" />
    <path d="M18 242 L22 325 Q21 342 4 342 Q-8 341 -8 326 L-10 253Z" />
  </g>;
};

const Scene04: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const stretch = interpolate(frame, [0, 180, 395], [1, 1.08, 1.72], { easing: Easing.inOut(Easing.cubic), ...clamp });
  const arrows = interpolate(frame, [70, 145], [.15, 1], { easing: ease, ...clamp });
  return <SceneFrame localFrame={frame} duration={duration} warmth={.42}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <BlackHole x={540} y={1555} r={203} frame={frame} id="tidal" scale={.78} tilt={-8} />
      <g opacity=".46" fill="none" stroke="#ff9c69" strokeWidth="2"><path d="M540 1140 C470 1260 425 1360 392 1475"/><path d="M540 1140 C610 1260 655 1360 688 1475"/></g>
      <ForceArrow x={390} y={638} length={92} opacity={arrows * .68} width={4} />
      <ForceArrow x={690} y={638} length={92} opacity={arrows * .68} width={4} />
      <ForceArrow x={410} y={1000} length={170 + stretch * 18} opacity={arrows} width={6} />
      <ForceArrow x={670} y={1000} length={170 + stretch * 18} opacity={arrows} width={6} />
      <HumanSilhouette stretch={stretch} frame={frame} />
      <circle cx="540" cy="572" r="49" fill="none" stroke="#79d4ff" strokeWidth="2" opacity=".55" />
    </svg>
    <div style={{ position: "absolute", top: 220, left: 72, right: 72 }}><div style={eyebrow}>04 / GAYA PASANG SURUT</div><h2 style={{ ...heading, fontSize: 58 }}>Dari manusia…<br/><span style={{ color: "#ff957b" }}>menjadi spaghetti</span></h2></div>
    <div style={{ position: "absolute", top: 802, left: 74, padding: "17px 22px", border: "1px solid rgba(255,155,122,.4)", borderRadius: 13, color: "#ffd1bf", fontSize: 25, background: "rgba(20,14,27,.7)" }}>TARIKAN LEBIH KUAT</div>
    <div style={{ position: "absolute", bottom: 440, left: 72, right: 72, padding: "23px 26px", background: "rgba(12,18,35,.85)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 16, color: "#cbd8e6", fontSize: 27, lineHeight: 1.4 }}>
      Bagian tubuh terdekat ditarik lebih kuat.<br/><span style={{ color: "#ffb27b" }}>Efek di horizon bergantung pada massa black hole.</span>
    </div>
  </SceneFrame>;
};

const Scene05: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const fall = interpolate(frame, [0, 275, 440], [0, 560, 705], { easing: Easing.inOut(Easing.quad), ...clamp });
  const redshift = interpolate(frame, [140, 420], [0, 1], { easing: ease, ...clamp });
  const fade = interpolate(frame, [380, 455], [0, .95], { easing: Easing.in(Easing.quad), ...clamp });
  return <SceneFrame localFrame={frame} duration={duration} warmth={.36}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <BlackHole x={540} y={1075} r={276} frame={frame} id="horizon" scale={.98} tilt={-14} ring />
      <g opacity={.32} fill="none" stroke="#7fbce9"><ellipse cx="540" cy="1075" rx="375" ry="162" strokeWidth="2"/><ellipse cx="540" cy="1075" rx="448" ry="204" strokeWidth="1.5" strokeDasharray="7 16"/></g>
      <g transform={`translate(540 ${352 + fall})`}>
        <circle r="12" fill={redshift > .55 ? "#ff5363" : "#b9e7ff"} />
        <circle r="28" fill={redshift > .55 ? "#ff284b" : "#51b8ff"} opacity=".32" />
        <circle r="54" fill={redshift > .55 ? "#f01e4b" : "#46aaff"} opacity=".12" />
        <path d="M-8 -76 L0 -96 L8 -76" fill="none" stroke={redshift > .55 ? "#ff7887" : "#b9e7ff"} strokeWidth="3" />
      </g>
      <g opacity={redshift * .74} stroke="#ff536a" fill="none"><path d="M450 580 Q540 625 630 580" strokeWidth="3"/><path d="M476 617 Q540 646 604 617" strokeWidth="2"/></g>
      <rect width={W} height={H} fill="#020208" opacity={fade} />
    </svg>
    <div style={{ position: "absolute", top: 224, left: 74, right: 74 }}><div style={eyebrow}>05 / EVENT HORIZON</div><h2 style={heading}>Titik tanpa<br/><span style={{ color: "#ff8b65" }}>jalan kembali</span></h2></div>
    <div style={{ position: "absolute", top: 650, right: 72, padding: "14px 19px", borderRadius: 13, border: "1px solid rgba(255,99,112,.42)", background: "rgba(36,9,22,.68)", color: "#ff9eac", fontSize: 25, letterSpacing: 2, opacity: .68 + redshift * .32 }}>CAHAYA SEMAKIN MERAH</div>
    <div style={{ position: "absolute", bottom: 440, left: 78, right: 78, padding: "22px 24px", background: "rgba(10,14,27,.8)", borderRadius: 14, color: "#d2ddeb", fontSize: 26, lineHeight: 1.42 }}>
      Pengamat jauh melihatmu makin redup dan memerah.<br/><span style={{ color: "#91d5ff" }}>Jam yang kamu bawa tetap berjalan normal.</span>
    </div>
  </SceneFrame>;
};

const Scene06: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const pullBack = interpolate(frame, [0, 360], [1.08, .53], { easing: Easing.inOut(Easing.cubic), ...clamp });
  const end = interpolate(frame, [120, 290], [0, 1], { easing: ease, ...clamp });
  const pulse = .5 + .5 * Math.sin(frame / 24);
  return <SceneFrame localFrame={frame} duration={duration} warmth={.54}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <BlackHole x={540} y={907} r={285} frame={frame} id="final" scale={pullBack} tilt={-18} />
      <g fill="none" stroke="#9bcfff" opacity={.14 + pulse * .08}>
        {[1, 1.32, 1.68].map((k, i) => <ellipse key={i} cx="540" cy="907" rx={300 * k} ry={110 * k} strokeWidth={i === 0 ? 3 : 1.4} strokeDasharray={i === 2 ? "3 20" : undefined} transform={`rotate(-18 540 907)`} />)}
      </g>
      <circle cx="540" cy="907" r="525" fill="none" stroke="#4a86b4" strokeWidth="2" opacity={.1 + pulse * .08} />
    </svg>
    <div style={{ position: "absolute", top: 245, left: 70, right: 70, textAlign: "center", opacity: end }}>
      <div style={eyebrow}>06 / APA YANG BELUM KITA KETAHUI</div>
      <h2 style={{ ...heading, fontSize: 53, marginTop: 32, lineHeight: 1.22 }}>FISIKA KITA<br/>BELUM PUNYA<br/><span style={{ color: "#c29aff" }}>JAWABAN LENGKAP</span></h2>
    </div>
    <div style={{ position: "absolute", top: 1260, left: 70, right: 70, textAlign: "center", opacity: end, transform: `translateY(${interpolate(end, [0, 1], [25, 0], clamp)}px)` }}>
      <div style={{ fontSize: 38, lineHeight: 1.3, color: "#f3eee9", fontWeight: 800, letterSpacing: 2 }}>SEMESTA MASIH<br/><span style={{ color: "#d49cff" }}>MENYIMPAN MISTERI.</span></div>
      <div style={{ margin: "28px auto 0", width: 94, height: 3, background: "linear-gradient(90deg,#69cfff,#d19cff,#ff9f66)" }} />
      <div style={{ marginTop: 25, color: "#a4b6cb", fontSize: 21, letterSpacing: 1 }}>Singularitas adalah prediksi relativitas umum — bukan jawaban final.</div>
    </div>
  </SceneFrame>;
};

const scenes = [Scene01, Scene02, Scene03, Scene04, Scene05, Scene06] as const;
const sceneEnds = [11.5, 20.75, 35.0, 50.4, 68.3, 90];

const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const cue = voiceLines.find((line) => time >= line.start && time < line.end);
  if (!cue) return null;
  const fadeIn = interpolate(time, [cue.start, cue.start + .12], [0, 1], { ...clamp });
  const fadeOut = interpolate(time, [cue.end - .12, cue.end], [1, 0], { ...clamp });
  return <div style={{ position: "absolute", left: 70, right: 70, bottom: 230, display: "flex", justifyContent: "center", opacity: fadeIn * fadeOut, zIndex: 20 }}>
    <div style={{ maxWidth: 930, padding: "21px 28px", borderRadius: 19, background: "rgba(3,7,16,.82)", border: "1px solid rgba(173,207,235,.23)", boxShadow: "0 12px 44px rgba(0,0,0,.28)", color: "#f5f3ef", textAlign: "center", fontSize: 37, fontWeight: 500, lineHeight: 1.35, letterSpacing: .1 }}>{cue.text}</div>
  </div>;
};

const eyebrow: React.CSSProperties = { color: "#9dc7e5", fontSize: 20, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" };
const titleStyle: React.CSSProperties = { color: "#f2f0ed", fontWeight: 850, letterSpacing: -2, textShadow: "0 7px 38px rgba(0,0,0,.7)" };
const heading: React.CSSProperties = { color: "#f0efed", fontSize: 64, fontWeight: 800, lineHeight: 1.13, letterSpacing: -1.5, margin: "20px 0 0", textShadow: "0 5px 24px rgba(0,0,0,.72)" };
const callout: React.CSSProperties = { position: "absolute", padding: "17px 20px", borderRadius: 14, background: "rgba(7,13,25,.82)", border: "1px solid rgba(255,255,255,.2)", color: "#eaf1f7", fontSize: 22, letterSpacing: 1.5, display: "flex", alignItems: "center", gap: 11 };
const dot: React.CSSProperties = { display: "inline-block", width: 9, height: 9, borderRadius: "50%", boxShadow: "0 0 14px currentColor" };

export const BlackHoleVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ backgroundColor: "#03050b", color: "#edf0f5", fontFamily: "Arial, Helvetica, sans-serif", overflow: "hidden" }}>
    {scenes.map((Scene, i) => {
      const start = Math.round(visualStarts[i] * fps);
      const end = Math.round(sceneEnds[i] * fps);
      return <Sequence key={i} from={start} durationInFrames={end - start} premountFor={Math.round(.6 * fps)}>
        <Scene duration={end - start} />
      </Sequence>;
    })}
    <Audio src={staticFile("audio/music/black-hole-score.wav")} volume={.13} />
    {voiceCues.map((cue) => <Sequence key={cue.file} from={Math.round(cue.from * fps)}>
      <Audio src={staticFile(`audio/voice/${cue.file}`)} volume={.92} />
    </Sequence>)}
    <Sequence from={Math.round(.2 * fps)}><Audio src={staticFile("audio/sfx/black-hole/impact.ogg")} volume={.22} /></Sequence>
    <Sequence from={Math.round(.1 * fps)}><Audio src={staticFile("audio/sfx/black-hole/riser.ogg")} volume={.14} /></Sequence>
    {[11.2, 25.2, 39.1, 57.4, 73.9].map((s, i) => <Sequence key={s} from={Math.round(s * fps)}><Audio src={staticFile(`audio/sfx/black-hole/${i === 4 ? "whoosh" : "transition"}.ogg`)} volume={i === 4 ? .16 : .1} /></Sequence>)}
    <Sequence from={Math.round(57.5 * fps)}><Audio src={staticFile("audio/sfx/black-hole/impact.ogg")} volume={.13} /></Sequence>
    <Sequence from={Math.round(82 * fps)}><Audio src={staticFile("audio/sfx/black-hole/riser.ogg")} volume={.1} /></Sequence>
    <Subtitle />
    <div style={{ position: "absolute", top: 74, left: 76, right: 76, display: "flex", justifyContent: "space-between", color: "rgba(203,221,240,.54)", fontSize: 17, fontWeight: 700, letterSpacing: 2, zIndex: 21 }}>
      <span>SEMESTA EKSTREM</span><span>BLACK HOLE · 01—06</span>
    </div>
    <div style={{ position: "absolute", left: 77, right: 77, bottom: 112, height: 2, background: "rgba(173,202,229,.14)", zIndex: 21 }}>
      <div style={{ width: `${(frame / (DURATION * fps)) * 100}%`, height: "100%", background: "linear-gradient(90deg,#4abfff,#b99aff,#ff995a)" }} />
    </div>
  </AbsoluteFill>;
};
