import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

// "Kucing Berlari" — 10 detik (300 frame @ 30 fps), 1080x1920.
// Kucing oranye berlari mengejar kupu-kupu di padang rumput saat matahari
// terbit: masuk berlari, melompat melewati batang kayu, berputar balik
// mengejar kupu-kupu, lalu melambat, mengeong, dan mendengkur bahagia.
// Pencahayaan adalah fitur utama: langit fajar, glow matahari, god rays,
// rim light di tubuh kucing, bayangan panjang, serbuk sari melayang,
// color grade hangat, grain + vignette (stack 5 layer ala skill
// remotion-motion-graphics). Audio lokal saja (lihat CAT-RUN.md).

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const c = theme.colors.catRun;

const wrap = (x: number, w: number) => ((x % w) + w) % w;

type CatProps = {
  frame: number;
  runAmount: number; // 0 = diam/settled, 1 = gallop penuh
  leapPitch: number; // derajat, negatif = hidung naik
  blink: boolean;
};

// Kucing tabby oranye profil samping, pose berlari (gallop).
// Origin lokal = tengah badan; kaki mencapai y ~ +190.
const RunningCat: React.FC<CatProps> = ({ frame, runAmount, leapPitch, blink }) => {
  // Fase gallop; saat melambat amplitudo mengecil ke pose duduk santai.
  const phase = frame * 0.62;
  const stretch = 1 + Math.sin(phase) * 0.055 * runAmount;
  const squash = 1 - Math.sin(phase) * 0.045 * runAmount;
  const bob = Math.sin(phase + 0.7) * 15 * runAmount;
  const headBob = Math.sin(phase + 1.3) * 4.5 * runAmount;
  const tailWave = Math.sin(frame / 6) * (6 + (1 - runAmount) * 10);
  const earBack = runAmount * 16;

  // Sudut kaki: pasangan depan & belakang beda fase (gallop), kaki jauh
  // sedikit tertinggal dari kaki dekat. Saat settled kaki menekuk rapi.
  const leg = (offset: number, settle: number) =>
    Math.sin(phase + offset) * 52 * runAmount + settle * (1 - runAmount);
  const frontNear = leg(0, 6);
  const frontFar = leg(0.65, -4);
  const hindNear = leg(Math.PI + 0.4, -10);
  const hindFar = leg(Math.PI + 1.05, 2);
  const knee = (offset: number) =>
    Math.max(0, Math.sin(phase + offset + 1.1)) * 46 * runAmount;

  const legPath = (
    hipX: number,
    hipY: number,
    angle: number,
    bend: number,
    fill: string,
    pawFill: string,
  ) => (
    <g transform={`rotate(${angle} ${hipX} ${hipY})`}>
      <path
        d={`M${hipX - 24} ${hipY - 30} Q${hipX + 30} ${hipY + 40} ${hipX + 12} ${hipY + 96} L${hipX - 16} ${hipY + 96} Q${hipX - 34} ${hipY + 30} ${hipX - 24} ${hipY - 30}Z`}
        fill={fill}
      />
      <g transform={`rotate(${-bend} ${hipX} ${hipY + 96})`}>
        <path
          d={`M${hipX - 15} ${hipY + 88} L${hipX + 13} ${hipY + 88} L${hipX + 9} ${hipY + 168} L${hipX - 11} ${hipY + 168}Z`}
          fill={fill}
        />
        <ellipse cx={hipX + 8} cy={hipY + 176} rx="27" ry="13" fill={pawFill} />
        <path
          d={`M${hipX + 16} ${hipY + 168} q3 7 8 8 M${hipX + 27} ${hipY + 170} q3 6 7 6`}
          fill="none"
          stroke={c.furDark}
          strokeWidth="2.4"
          opacity=".65"
        />
      </g>
    </g>
  );

  return (
    <g transform={`translate(0 ${bob}) rotate(${leapPitch}) scale(${stretch} ${squash})`}>
      {/* Ekor streaming ke belakang, bergelombang mengikuti kecepatan */}
      <path
        d={`M-178 -34 C-262 ${-58 + tailWave * 0.4} -318 ${-30 + tailWave} -352 ${-74 + tailWave * 1.4} C-372 ${-102 + tailWave} -348 ${-128 + tailWave * 0.7} -326 ${-104 + tailWave * 0.8}`}
        fill="none"
        stroke="url(#catRunFur)"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        d={`M-352 ${-74 + tailWave * 1.4} C-366 ${-96 + tailWave} -350 ${-120 + tailWave * 0.8} -330 ${-104 + tailWave * 0.8}`}
        fill="none"
        stroke={c.cream}
        strokeWidth="15"
        strokeLinecap="round"
        opacity=".9"
      />
      {/* Kaki jauh (lebih gelap, di belakang badan) */}
      {legPath(118, 58, frontFar, knee(0.65), c.furDark, c.furLight)}
      {legPath(-128, 58, hindFar, knee(Math.PI + 1.05), c.furDark, c.furLight)}
      {/* Badan memanjang khas gallop */}
      <path
        d="M-196 -18 C-190 -92 -96 -128 8 -124 C112 -120 196 -88 204 -30 C210 26 150 74 52 84 C-58 95 -188 62 -196 -18Z"
        fill="url(#catRunFur)"
      />
      {/* Perut krem */}
      <path
        d="M-150 44 Q-30 92 118 58 Q60 96 -40 92 Q-122 84 -150 44Z"
        fill={c.cream}
        opacity=".92"
      />
      {/* Garis tabby di punggung & sisi badan */}
      <path
        d="M-128 -104 Q-112 -66 -128 -34 M-66 -120 Q-50 -78 -66 -42 M2 -122 Q16 -82 2 -46 M70 -114 Q82 -76 70 -44 M132 -96 Q142 -64 132 -36"
        fill="none"
        stroke={c.stripe}
        strokeWidth="13"
        strokeLinecap="round"
        opacity=".62"
      />
      {/* Paha belakang membulat */}
      <ellipse cx="-138" cy="18" rx="62" ry="72" fill="url(#catRunFur)" transform="rotate(18 -138 18)" />
      <path d="M-168 -34 Q-140 -6 -150 34" fill="none" stroke={c.stripe} strokeWidth="10" strokeLinecap="round" opacity=".55" />
      {/* Kaki dekat */}
      {legPath(146, 62, frontNear, knee(0), c.fur, c.cream)}
      {legPath(-104, 62, hindNear, knee(Math.PI + 0.4), c.fur, c.cream)}
      {/* Leher / dada krem */}
      <path d="M158 -78 Q214 -52 210 8 Q186 52 138 40 Q122 -20 158 -78Z" fill={c.cream} opacity=".95" />
      {/* Kepala */}
      <g transform={`translate(218 -96) rotate(${headBob})`}>
        {/* Telinga tertiup ke belakang saat berlari */}
        <g transform={`rotate(${-earBack} -34 -58)`}>
          <path d="M-58 -38 L-96 -104 L-18 -78Z" fill={c.furDark} />
          <path d="M-56 -52 L-80 -92 L-32 -72Z" fill={c.earPink} />
        </g>
        <g transform={`rotate(${-earBack * 0.8} 26 -66)`}>
          <path d="M2 -62 L-16 -130 L52 -88Z" fill={c.fur} />
          <path d="M8 -72 L-2 -112 L38 -84Z" fill={c.earPink} />
        </g>
        <circle cx="0" cy="0" r="86" fill="url(#catRunFurLight)" />
        {/* Pipi & moncong */}
        <ellipse cx="52" cy="30" rx="48" ry="36" fill={c.cream} />
        <path d="M-70 22 Q-86 62 -48 84 Q-66 44 -52 14Z" fill={c.furLight} opacity=".8" />
        {/* Corak tabby di dahi */}
        <path
          d="M-24 -72 Q-16 -48 -24 -30 M4 -78 Q10 -52 4 -34 M32 -70 Q36 -48 30 -32"
          fill="none"
          stroke={c.stripe}
          strokeWidth="8"
          strokeLinecap="round"
          opacity=".7"
        />
        {/* Mata fokus ke kupu-kupu + kedip */}
        <ellipse cx="38" cy="-16" rx="13" ry={blink ? 2 : 16} fill={c.eye} />
        <ellipse cx="43" cy="-16" rx="3.6" ry={blink ? 1 : 11} fill={c.ink} />
        <circle cx="40" cy="-23" r="3.4" fill="#FFFFFF" opacity={blink ? 0 : 0.95} />
        <path d="M18 -38 Q38 -48 58 -36" fill="none" stroke={c.stripe} strokeWidth="5" strokeLinecap="round" opacity=".6" />
        {/* Hidung, mulut terbuka senang, lidah kecil saat settled */}
        <path d="M84 16 Q94 10 100 18 Q96 28 88 28 Q82 24 84 16Z" fill={c.nose} />
        <path
          d={`M88 30 Q84 ${44 + (1 - runAmount) * 10} 68 46 M88 30 Q96 42 106 38`}
          fill="none"
          stroke={c.ink}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <ellipse cx="76" cy={50 + (1 - runAmount) * 6} rx="10" ry={4 + (1 - runAmount) * 7} fill={c.earPink} opacity={0.35 + (1 - runAmount) * 0.65} />
        {/* Kumis tertiup angin */}
        <path
          d={`M66 22 L${128 - runAmount * 14} ${8 - runAmount * 8} M68 34 L132 34 M64 46 L${122 - runAmount * 10} ${58 + runAmount * 6}`}
          fill="none"
          stroke="#FFF6E2"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".92"
        />
        {/* Rim light matahari terbit di sisi atas kepala */}
        <path
          d="M-58 -62 Q6 -96 62 -58"
          fill="none"
          stroke={c.rim}
          strokeWidth="9"
          strokeLinecap="round"
          opacity=".95"
          filter="url(#catRunGlow)"
        />
      </g>
      {/* Rim light sepanjang punggung — cahaya fajar menyentuh bulu */}
      <path
        d="M-188 -44 C-150 -112 -40 -134 62 -122 C140 -113 196 -84 206 -40"
        fill="none"
        stroke={c.rim}
        strokeWidth="11"
        strokeLinecap="round"
        opacity=".9"
        filter="url(#catRunGlow)"
      />
      <path
        d="M-170 -30 C-120 -88 -10 -104 90 -92"
        fill="none"
        stroke="#FFF3D0"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".75"
      />
    </g>
  );
};

const Butterfly: React.FC<{ frame: number; x: number; y: number; opacity: number }> = ({
  frame,
  x,
  y,
  opacity,
}) => {
  const flap = 0.35 + Math.abs(Math.sin(frame * 0.85)) * 0.65;
  const tilt = Math.sin(frame / 9) * 14;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`} opacity={opacity}>
      <ellipse cx="0" cy="16" rx="26" ry="7" fill="#3A2A1A" opacity=".18" />
      <g transform={`scale(${flap} 1)`}>
        <path d="M0 0 C-44 -40 -72 -34 -66 -8 C-61 14 -30 16 0 6Z" fill={c.butterflyA} />
        <path d="M0 6 C-36 10 -48 34 -32 44 C-16 53 -2 30 0 12Z" fill={c.butterflyB} />
        <path d="M0 0 C44 -40 72 -34 66 -8 C61 14 30 16 0 6Z" fill={c.butterflyA} />
        <path d="M0 6 C36 10 48 34 32 44 C16 53 2 30 0 12Z" fill={c.butterflyB} />
        <circle cx="-40" cy="-14" r="7" fill="#FFF3D0" opacity=".9" />
        <circle cx="40" cy="-14" r="7" fill="#FFF3D0" opacity=".9" />
        <circle cx="-24" cy="26" r="5" fill="#FFF3D0" opacity=".8" />
        <circle cx="24" cy="26" r="5" fill="#FFF3D0" opacity=".8" />
      </g>
      <ellipse cx="0" cy="6" rx="6" ry="20" fill="#4A2E3F" />
      <circle cx="0" cy="-14" r="7" fill="#4A2E3F" />
      <path d="M-3 -19 Q-16 -34 -26 -36 M3 -19 Q16 -34 26 -36" fill="none" stroke="#4A2E3F" strokeWidth="3" strokeLinecap="round" />
      {/* Kilau sayap kena cahaya matahari */}
      <circle cx="0" cy="-4" r="34" fill="url(#catRunSunGlow)" opacity=".55" />
    </g>
  );
};

const Tree: React.FC<{ x: number; y: number; scale: number; tone: string; leaf: string }> = ({
  x,
  y,
  scale,
  tone,
  leaf,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-16 0 Q-8 -150 -22 -260 L14 -260 Q4 -140 18 0Z" fill={tone} />
    <path d="M-6 -190 Q-70 -240 -104 -300 M2 -220 Q62 -272 96 -318" fill="none" stroke={tone} strokeWidth="17" strokeLinecap="round" />
    <circle cx="-92" cy="-330" r="86" fill={leaf} />
    <circle cx="72" cy="-356" r="96" fill={leaf} />
    <circle cx="-6" cy="-420" r="104" fill={leaf} />
    <circle cx="-40" cy="-452" r="58" fill={c.leafLight} opacity=".75" />
    <circle cx="58" cy="-392" r="44" fill={c.leafLight} opacity=".6" />
    {/* Tepi daun menyala kena cahaya fajar */}
    <path d="M-96 -398 Q-30 -492 66 -452" fill="none" stroke={c.rim} strokeWidth="8" strokeLinecap="round" opacity=".55" />
  </g>
);

export const CatRun: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (seconds: number) => Math.round(seconds * fps);

  // --- Koreografi utama -------------------------------------------------
  const catX = interpolate(
    frame,
    [0, at(0.6), at(2), at(3.5), at(5), at(5.6), at(6.17), at(8), at(9), at(10)],
    [-340, -70, 310, 560, 835, 885, 830, 545, 520, 520],
    { easing: theme.ease.inOut, ...clamp },
  );
  // Lompatan melewati batang kayu (frame 105–150): parabola halus.
  const leapT = interpolate(frame, [at(3.5), at(5)], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    ...clamp,
  });
  const leapHeight =
    frame >= at(3.5) && frame <= at(5) ? Math.sin(leapT * Math.PI) * 275 : 0;
  const leapPitch = interpolate(
    frame,
    [at(3.4), at(3.9), at(4.4), at(5), at(5.25)],
    [0, -15, -2, 13, 0],
    { easing: theme.ease.inOut, ...clamp },
  );
  // Putar balik mengejar kupu-kupu (frame 150–185): squash saat berbalik.
  const facing = interpolate(frame, [at(5.1), at(5.5), at(6.17)], [1, 0.14, -1], {
    easing: theme.ease.inOut,
    ...clamp,
  });
  const runIn = interpolate(frame, [at(0.15), at(0.7)], [0, 1], {
    easing: theme.ease.out,
    ...clamp,
  });
  const runOut = interpolate(frame, [at(7.9), at(8.8)], [1, 0], {
    easing: theme.ease.out,
    ...clamp,
  });
  const airborne = frame >= at(3.5) && frame <= at(5) ? 0.45 : 1;
  const runAmount = runIn * runOut * airborne;
  const groundY = 1246;
  const catY = groundY - leapHeight;
  const blink =
    frame % 141 > 137 || (frame > at(8.6) && frame % 67 < 4);

  // Scroll dunia untuk parallax: maju saat lari ke kanan, mundur saat balik.
  const scroll = interpolate(
    frame,
    [0, at(3.5), at(5), at(6.17), at(8), at(10)],
    [0, 850, 1200, 1350, 750, 720],
    { easing: theme.ease.inOut, ...clamp },
  );
  const logX = 1725 - scroll;
  const heroTreeX = 2320 - scroll;

  // Kupu-kupu selalu selangkah di depan, akhirnya hinggap dekat hidung.
  const butterflyX = interpolate(
    frame,
    [0, at(0.7), at(3.5), at(5), at(6.17), at(8), at(9.2), at(10)],
    [330, 640, 985, 905, 745, 275, 252, 252],
    { easing: theme.ease.inOut, ...clamp },
  );
  const butterflyY =
    interpolate(
      frame,
      [0, at(2), at(3.5), at(4.25), at(5), at(6.17), at(8), at(9.2), at(10)],
      [980, 1040, 1010, 830, 990, 1030, 1085, 1128, 1128],
      { easing: theme.ease.inOut, ...clamp },
    ) + Math.sin(frame / 7) * 16;
  const butterflyOpacity = interpolate(frame, [at(0.35), at(0.65)], [0, 1], {
    easing: theme.ease.out,
    ...clamp,
  });

  // --- Teks -------------------------------------------------------------
  const titleIn = spring({
    frame: frame - at(0.1),
    fps,
    config: theme.spring.playful,
  });
  const titleOpacity = interpolate(frame, [at(2.3), at(2.85)], [1, 0], {
    easing: theme.ease.in,
    ...clamp,
  });
  const hup = spring({ frame: frame - at(3.85), fps, config: theme.spring.playful });
  const hupOpacity = interpolate(frame, [at(4.55), at(4.9)], [1, 0], {
    easing: theme.ease.in,
    ...clamp,
  });
  const meowText = spring({ frame: frame - at(8.3), fps, config: theme.spring.playful });
  const endCard = spring({ frame: frame - at(8.65), fps, config: theme.spring.smooth });

  const cameraScale = interpolate(
    frame,
    [0, at(3.5), at(4.3), at(6.17), at(10)],
    [1, 1.03, 1.07, 1.04, 1.055],
    { easing: theme.ease.inOut, ...clamp },
  );
  const sunPulse = 0.9 + Math.sin(frame / 46) * 0.1;

  // Langkah kaki: tick lembut mengikuti ritme gallop.
  const pawTicks: number[] = [];
  for (let t = 0.55; t <= 3.45; t += 0.24) pawTicks.push(t);
  for (let t = 6.25; t <= 7.85; t += 0.26) pawTicks.push(t);

  const flowerColors = [c.flowerA, c.flowerB, c.flowerC, "#FFFFFF"];

  return (
    <AbsoluteFill
      style={{ overflow: "hidden", background: c.skyTop, fontFamily: theme.fonts.display }}
    >
      <AbsoluteFill style={{ transform: `scale(${cameraScale})`, transformOrigin: "50% 58%" }}>
        {/* Layer 1 — background: langit fajar */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, ${c.skyTop} 0%, ${c.skyMid} 34%, ${c.skyWarm} 58%, ${c.skyHorizon} 72%, ${c.meadowFar} 72.2%, ${c.meadow} 100%)`,
          }}
        />
        <svg
          viewBox="0 0 1080 1920"
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient id="catRunFur" x1="0" y1="0" x2="0.7" y2="1">
              <stop stopColor={c.furLight} />
              <stop offset=".45" stopColor={c.fur} />
              <stop offset="1" stopColor={c.furDark} />
            </linearGradient>
            <linearGradient id="catRunFurLight" x1="0" y1="0" x2="0.8" y2="1">
              <stop stopColor="#FFD9A0" />
              <stop offset=".55" stopColor={c.furLight} />
              <stop offset="1" stopColor={c.fur} />
            </linearGradient>
            <radialGradient id="catRunSunGlow">
              <stop stopColor="#FFF7D6" stopOpacity=".95" />
              <stop offset=".35" stopColor="#FFDF8E" stopOpacity=".55" />
              <stop offset="1" stopColor="#FFB35C" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="catRunRay" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#FFE9B0" stopOpacity=".5" />
              <stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="catRunMeadow" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={c.meadowLight} />
              <stop offset=".35" stopColor={c.meadow} />
              <stop offset="1" stopColor={c.meadowDeep} />
            </linearGradient>
            <radialGradient id="catRunVignette">
              <stop offset=".52" stopColor="#2A1608" stopOpacity="0" />
              <stop offset="1" stopColor="#2A1608" stopOpacity=".5" />
            </radialGradient>
            <filter id="catRunSoft" x="-40%" y="-120%" width="180%" height="340%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="catRunGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="catRunGrain">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          {/* Bintang terakhir yang memudar di langit atas */}
          <g fill="#FFF6DE">
            {Array.from({ length: 26 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 173 + 60) % 1080}
                cy={40 + ((i * 97) % 330)}
                r={1.4 + (i % 3)}
                opacity={0.25 + 0.4 * Math.abs(Math.sin(frame / 24 + i * 1.7))}
              />
            ))}
          </g>

          {/* Matahari terbit rendah di kanan + glow berdenyut */}
          <circle cx="872" cy="1128" r={430 * sunPulse} fill="url(#catRunSunGlow)" />
          <circle cx="872" cy="1128" r="86" fill="#FFF3C4" />
          <circle cx="872" cy="1128" r="64" fill="#FFFBEB" />

          {/* God rays menyebar dari matahari, berputar sangat pelan */}
          <g opacity=".5" transform={`rotate(${Math.sin(frame / 90) * 2.5} 872 1128)`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M872 1128 L${-260 + i * 60} ${240 + i * 190} L${-60 + i * 90} ${420 + i * 200}Z`}
                fill="url(#catRunRay)"
                opacity={0.34 - i * 0.045}
              />
            ))}
          </g>

          {/* Awan fajar melayang pelan (parallax paling jauh) */}
          <g fill={c.cloud} opacity=".85">
            {[0, 1, 2, 3].map((i) => {
              const cx = wrap(i * 430 - scroll * 0.08 - frame * 0.35, 1560) - 240;
              const cy = 300 + i * 128 + Math.sin(frame / 60 + i * 2) * 8;
              const s = 0.8 + (i % 3) * 0.28;
              return (
                <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
                  <ellipse cx="0" cy="0" rx="150" ry="42" />
                  <ellipse cx="-84" cy="14" rx="96" ry="32" />
                  <ellipse cx="88" cy="12" rx="104" ry="34" />
                  <ellipse cx="6" cy="-30" rx="92" ry="38" fill="#FFE7C4" />
                </g>
              );
            })}
          </g>

          {/* Burung pagi jauh */}
          <g stroke="#5A4632" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".65">
            {[0, 1, 2].map((i) => {
              const bx = wrap(180 + i * 190 + frame * (1.6 + i * 0.3), 1400) - 160;
              const by = 430 + i * 66 + Math.sin(frame / 14 + i * 2.4) * 12;
              const flap = Math.sin(frame / 5 + i * 2) * 9;
              return (
                <path
                  key={i}
                  d={`M${bx - 24} ${by + flap} Q${bx - 8} ${by - 8} ${bx} ${by} Q${bx + 8} ${by - 8} ${bx + 24} ${by + flap}`}
                />
              );
            })}
          </g>

          {/* Bukit jauh (parallax lambat) */}
          <g transform={`translate(${-wrap(scroll * 0.16, 1080)} 0)`}>
            {[0, 1080].map((off) => (
              <path
                key={off}
                d={`M${off} 1380 L${off} 1210 Q${off + 220} 1088 ${off + 470} 1176 Q${off + 700} 1252 ${off + 880} 1150 Q${off + 1000} 1096 ${off + 1080} 1160 L${off + 1080} 1380Z`}
                fill={c.hillFar}
                opacity=".82"
              />
            ))}
          </g>
          {/* Pohon jauh di bukit */}
          {[0, 1, 2, 3, 4].map((i) => (
            <Tree
              key={i}
              x={wrap(i * 360 + 140 - scroll * 0.3, 1720) - 320}
              y={1338}
              scale={0.52 + (i % 3) * 0.12}
              tone={c.trunkFar}
              leaf={c.leafFar}
            />
          ))}
          {/* Bukit dekat */}
          <g transform={`translate(${-wrap(scroll * 0.38, 1080)} 0)`}>
            {[0, 1080].map((off) => (
              <path
                key={off}
                d={`M${off} 1460 L${off} 1332 Q${off + 300} 1248 ${off + 560} 1320 Q${off + 820} 1388 ${off + 1080} 1306 L${off + 1080} 1460Z`}
                fill={c.hillNear}
              />
            ))}
          </g>

          {/* Layer 2 — aset: padang rumput */}
          <path d="M0 1408 Q360 1368 720 1402 T1080 1392 V1920 H0Z" fill="url(#catRunMeadow)" />
          {/* Jalur cahaya matahari di rumput */}
          <path
            d="M560 1410 L1080 1388 L1080 1920 L820 1920 Q640 1660 560 1410Z"
            fill="#FFDF8E"
            opacity=".16"
          />
          {/* Tekstur rumput tanah (parallax penuh) */}
          <g stroke={c.grassDark} strokeWidth="5" strokeLinecap="round" opacity=".5">
            {Array.from({ length: 34 }, (_, i) => {
              const gx = wrap(i * 137 - scroll, 1240) - 80;
              const gy = 1460 + ((i * 83) % 380);
              const sway = Math.sin(frame / 16 + i * 1.9) * 5;
              return (
                <path
                  key={i}
                  d={`M${gx} ${gy} q${sway} -26 ${sway - 8} -44 M${gx + 12} ${gy} q${sway + 4} -30 ${sway + 14} -46`}
                  fill="none"
                />
              );
            })}
          </g>

          {/* Batang kayu yang dilompati */}
          <g transform={`translate(${logX} 1436)`}>
            <ellipse cx="0" cy="34" rx="190" ry="20" fill="#2E1C0E" opacity=".3" filter="url(#catRunSoft)" />
            <path d="M-178 22 Q-186 -26 -120 -38 L132 -34 Q186 -28 180 18 Q120 44 -40 42 Q-150 40 -178 22Z" fill={c.log} />
            <path d="M-160 -14 Q0 -34 162 -12" fill="none" stroke={c.logLight} strokeWidth="12" strokeLinecap="round" opacity=".8" />
            <path d="M-120 12 Q-20 26 110 10 M-70 -22 Q30 -30 96 -20" fill="none" stroke={c.logDark} strokeWidth="6" strokeLinecap="round" opacity=".65" />
            <ellipse cx="-168" cy="-4" rx="20" ry="30" fill={c.logLight} />
            <ellipse cx="-168" cy="-4" rx="11" ry="19" fill="none" stroke={c.logDark} strokeWidth="4" opacity=".7" />
            <ellipse cx="-168" cy="-4" rx="4.5" ry="8" fill="none" stroke={c.logDark} strokeWidth="3" opacity=".7" />
            {/* Lumut & jamur kecil di batang */}
            <path d="M-60 -36 Q-20 -52 34 -40 Q-6 -26 -60 -36Z" fill={c.leaf} opacity=".85" />
            <g transform="translate(96 -34)">
              <rect x="-4" y="-16" width="8" height="18" rx="3" fill="#FFF1D6" />
              <path d="M-20 -14 Q0 -38 20 -14 Q0 -6 -20 -14Z" fill={c.accent} />
              <circle cx="-7" cy="-20" r="3.4" fill="#FFF6E2" />
              <circle cx="7" cy="-24" r="2.6" fill="#FFF6E2" />
            </g>
            {/* Rim light di tepi atas batang */}
            <path d="M-150 -30 Q0 -48 158 -24" fill="none" stroke={c.rim} strokeWidth="6" strokeLinecap="round" opacity=".7" />
          </g>

          {/* Pohon besar tempat kucing berputar balik */}
          <Tree x={heroTreeX} y={1468} scale={1.18} tone={c.trunk} leaf={c.leaf} />

          {/* Bayangan panjang kucing, menjauhi matahari, mengikuti lompatan */}
          <ellipse
            cx={catX - 150 - leapHeight * 0.35}
            cy={1452}
            rx={310 - leapHeight * 0.42}
            ry={30 - leapHeight * 0.045}
            fill="#33200E"
            opacity={0.34 - leapHeight * 0.00055}
            filter="url(#catRunSoft)"
            transform={`rotate(-4 ${catX - 150} 1452)`}
          />

          {/* Debu emas beterbangan di kaki saat berlari */}
          <g>
            {Array.from({ length: 16 }, (_, i) => {
              const age = ((frame + i * 6) % 40) / 40;
              const dir = facing >= 0 ? 1 : -1;
              return (
                <circle
                  key={i}
                  cx={catX - dir * (130 + age * 230) + Math.sin(i * 7.3) * 26}
                  cy={1446 - age * 84 - (i % 4) * 9}
                  r={9 + age * 34}
                  fill="#FFE3AC"
                  opacity={(1 - age) * 0.3 * runAmount}
                />
              );
            })}
          </g>

          {/* Garis kecepatan saat gallop penuh */}
          <g stroke="#FFF3D0" strokeLinecap="round" opacity={runAmount * 0.5}>
            {[0, 1, 2, 3].map((i) => {
              const dir = facing >= 0 ? 1 : -1;
              const lx = catX - dir * (330 + ((frame * 26 + i * 90) % 190));
              const ly = catY - 90 + i * 62;
              return (
                <path
                  key={i}
                  d={`M${lx} ${ly} L${lx - dir * (86 + i * 22)} ${ly}`}
                  strokeWidth={5 - i * 0.7}
                  opacity={0.75 - i * 0.15}
                />
              );
            })}
          </g>

          {/* Kucing (flip saat berbalik arah) */}
          <g transform={`translate(${catX} ${catY}) scale(${facing} 1)`}>
            <RunningCat frame={frame} runAmount={runAmount} leapPitch={leapPitch} blink={blink} />
          </g>

          <Butterfly frame={frame} x={butterflyX} y={butterflyY} opacity={butterflyOpacity} />

          {/* Bunga & rumput latar depan (parallax tercepat) */}
          <g>
            {Array.from({ length: 26 }, (_, i) => {
              const fx = wrap(i * 173 - scroll * 1.12, 1320) - 120;
              const fy = 1520 + ((i * 61) % 330);
              const s = 0.75 + ((i * 37) % 40) / 55;
              const sway = Math.sin(frame / 15 + i * 2.2) * 6;
              const petal = flowerColors[i % flowerColors.length];
              return (
                <g key={i} transform={`translate(${fx} ${fy}) scale(${s})`}>
                  <path d={`M0 44 Q${sway} 16 ${sway} -6`} fill="none" stroke={c.grassDark} strokeWidth="5" strokeLinecap="round" />
                  <path d="M2 30 Q-24 22 -30 2 Q-8 2 2 30Z" fill={c.leaf} />
                  <g transform={`translate(${sway} -14)`}>
                    {[0, 72, 144, 216, 288].map((a) => (
                      <ellipse
                        key={a}
                        cx={Math.cos((a * Math.PI) / 180) * 13}
                        cy={Math.sin((a * Math.PI) / 180) * 13}
                        rx="11"
                        ry="8"
                        fill={petal}
                        transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 13} ${Math.sin((a * Math.PI) / 180) * 13})`}
                      />
                    ))}
                    <circle r="7.5" fill="#FFC94D" />
                  </g>
                </g>
              );
            })}
          </g>

          {/* Serbuk sari / debu cahaya melayang di sinar matahari */}
          <g fill="#FFF0BC">
            {Array.from({ length: 38 }, (_, i) => {
              const px = wrap(i * 211 + frame * (0.5 + (i % 4) * 0.22), 1180) - 50;
              const py = 620 + ((i * 149) % 980) + Math.sin(frame / 26 + i * 2.6) * 22;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={1.8 + (i % 3) * 1.3}
                  opacity={0.22 + 0.5 * Math.abs(Math.sin(frame / 18 + i * 1.9))}
                />
              );
            })}
          </g>

          {/* Layer 4 — color grade hangat */}
          <rect width="1080" height="1920" fill="#FF9A3C" opacity=".07" />
          <rect width="1080" height="1920" fill="url(#catRunSunGlow)" opacity=".12" transform="translate(330 500) scale(1.6)" />
          {/* Layer 5 — grain + vignette */}
          <rect width="1080" height="1920" filter="url(#catRunGrain)" opacity=".05" />
          <rect width="1080" height="1920" fill="url(#catRunVignette)" />
        </svg>
      </AbsoluteFill>

      {/* Layer 3 — tipografi */}
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
          opacity: titleOpacity,
          color: "#FFF7E6",
          textShadow: "0 4px 30px rgba(90,40,10,.55)",
          transform: `translateY(${interpolate(titleIn, [0, 1], [44, 0], clamp)}px) scale(${interpolate(titleIn, [0, 1], [0.92, 1], clamp)})`,
        }}
      >
        <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: 9 }}>PAGI DI PADANG RUMPUT</div>
        <div style={{ marginTop: 16, fontSize: 96, fontWeight: 900, letterSpacing: 1, lineHeight: 1.02 }}>
          KUCING
          <br />
          BERLARI!
        </div>
        <div
          style={{
            margin: "22px auto 0",
            width: 92,
            height: 4,
            borderRadius: 2,
            background: c.rim,
            transform: `scaleX(${titleIn})`,
          }}
        />
        <div style={{ marginTop: 18, fontSize: 31, fontWeight: 600, letterSpacing: 1 }}>
          mengejar kupu-kupu saat matahari terbit
        </div>
      </div>

      {/* Seruan kecil saat melompat */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          width: "100%",
          textAlign: "center",
          opacity: hupOpacity,
          color: "#FFF7E6",
          fontSize: 74,
          fontWeight: 900,
          letterSpacing: 2,
          textShadow: "0 4px 26px rgba(90,40,10,.6)",
          transform: `translateY(${interpolate(hup, [0, 1], [36, 0], clamp)}px) rotate(-4deg) scale(${interpolate(hup, [0, 1], [0.7, 1], clamp)})`,
        }}
      >
        Hup!
      </div>

      {/* Meong di akhir */}
      <div
        style={{
          position: "absolute",
          top: 880,
          left: 90,
          opacity: interpolate(meowText, [0, 1], [0, 1], clamp),
          color: "#FFF7E6",
          fontSize: 58,
          fontWeight: 900,
          letterSpacing: 1,
          textShadow: "0 4px 24px rgba(90,40,10,.6)",
          transform: `translateY(${interpolate(meowText, [0, 1], [28, 0], clamp)}px) rotate(-5deg) scale(${interpolate(meowText, [0, 1], [0.7, 1], clamp)})`,
        }}
      >
        Meong!
      </div>

      {/* Kartu penutup */}
      <div
        style={{
          position: "absolute",
          bottom: 128,
          left: 64,
          right: 64,
          textAlign: "center",
          opacity: interpolate(endCard, [0, 1], [0, 1], clamp),
          transform: `translateY(${interpolate(endCard, [0, 1], [30, 0], clamp)}px)`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            padding: "20px 36px",
            border: "1px solid rgba(255,240,210,.55)",
            borderRadius: 999,
            color: "#FFF6E2",
            background: "rgba(74,44,18,.52)",
            backdropFilter: "blur(6px)",
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          Sampai jumpa di padang rumput
        </span>
      </div>

      {/* Audio lokal saja — foley CC0 + vokalisasi kucing sintetis lokal.
          Lihat CAT-RUN.md untuk tabel cue & provenans. */}
      <Sequence from={at(0.1)}>
        <Audio src={staticFile("audio/sfx/roomtone.ogg")} volume={0.05} />
      </Sequence>
      <Sequence from={at(0.6)}>
        <Audio src={staticFile("audio/sfx/pop.ogg")} volume={0.16} />
      </Sequence>
      {pawTicks.map((t, i) => (
        <Sequence key={i} from={at(t)}>
          <Audio src={staticFile("audio/sfx/tick.ogg")} volume={i % 2 === 0 ? 0.075 : 0.055} />
        </Sequence>
      ))}
      <Sequence from={at(3.55)}>
        <Audio src={staticFile("audio/sfx/whoosh.ogg")} volume={0.34} />
      </Sequence>
      <Sequence from={at(4.98)}>
        <Audio src={staticFile("audio/sfx/impact.ogg")} volume={0.3} />
      </Sequence>
      <Sequence from={at(5.55)}>
        <Audio src={staticFile("audio/sfx/whoosh.ogg")} volume={0.22} />
      </Sequence>
      <Sequence from={at(6.05)}>
        <Audio src={staticFile("audio/sfx/pop.ogg")} volume={0.11} />
      </Sequence>
      <Sequence from={at(8.28)}>
        <Audio src={staticFile("audio/sfx/meow.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={at(8.72)}>
        <Audio src={staticFile("audio/sfx/purr.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={at(8.78)}>
        <Audio src={staticFile("audio/sfx/ding.ogg")} volume={0.12} />
      </Sequence>
    </AbsoluteFill>
  );
};
