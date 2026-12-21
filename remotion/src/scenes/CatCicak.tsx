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

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const smooth = Easing.bezier(0.22, 1, 0.36, 1);

const Gecko: React.FC<{ frame: number; x: number; y: number; opacity: number; escape: number }> = ({ frame, x, y, opacity, escape }) => {
  const wiggle = Math.sin(frame / 4) * 4;
  const scurryX = interpolate(frame, [145, 158, 170], [0, 30, 0], { easing: smooth, ...clamp });
  return (
    <g transform={`translate(${x + scurryX + escape * 75} ${y - escape * 125}) rotate(${wiggle + escape * 24}) scale(${1 - escape * 0.18})`} opacity={opacity}>
      <path d="M-25 4 C-44 -3 -51 -20 -67 -13 C-81 -7 -77 9 -65 8 C-54 6 -57 -2 -66 -4" fill="none" stroke="#438665" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="-4" cy="2" rx="28" ry="15" fill="url(#geckoBody)" />
      <ellipse cx="17" cy="-5" rx="17" ry="14" fill="url(#geckoHead)" />
      <path d="M-18 -10 Q-28 -24 -38 -18 M-14 12 Q-28 26 -38 18 M2 -12 Q4 -29 15 -24 M8 11 Q21 26 30 20" fill="none" stroke="#559b73" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="-39" cy="-19" rx="5" ry="3.5" fill="#c6e4a3" /><ellipse cx="-39" cy="19" rx="5" ry="3.5" fill="#c6e4a3" />
      <ellipse cx="15" cy="-25" rx="5" ry="3.5" fill="#c6e4a3" /><ellipse cx="31" cy="20" rx="5" ry="3.5" fill="#c6e4a3" />
      <circle cx="23" cy="-9" r="4.7" fill="#142b20" /><circle cx="24.5" cy="-10.5" r="1.5" fill="#f3f8d9" />
      <path d="M4 -13 Q13 -23 22 -18" fill="none" stroke="#c2df9e" strokeWidth="3" opacity=".8" />
      <circle cx="-12" cy="-4" r="2" fill="#b3d98f" /><circle cx="-2" cy="5" r="1.6" fill="#b3d98f" /><circle cx="8" cy="-1" r="2" fill="#b3d98f" />
    </g>
  );
};

const Cat: React.FC<{ frame: number; x: number; y: number; crouch: number; leap: number; reach: number; caught: number }> = ({ frame, x, y, crouch, leap, reach, caught }) => {
  const tail = Math.sin(frame / 13) * 17 + Math.sin(frame / 6) * 4;
  const blink = (frame % 181 > 176 && frame % 181 < 179) || (frame > 245 && frame % 91 < 3);
  const earTwitch = Math.sin(frame / 8) * 2.2;
  const pawX = 284 + reach * 104;
  const pawY = 213 - reach * 118;
  const bodyBob = Math.sin(frame / 10) * (1 - leap) * 2;
  return (
    <g transform={`translate(${x} ${y + bodyBob})`}>
      {/* warm penumbra that tracks the body across the floor */}
      <ellipse cx="167" cy="250" rx={133 - leap * 24} ry="15" fill="#251d19" opacity=".24" filter="url(#softShadow)" />
      {/* plumed tail, drawn behind the body */}
      <path d={`M102 194 C67 180 57 ${147 + tail * .15} 68 ${119 + tail} C77 96 105 106 92 127 C84 140 76 134 78 126`} fill="none" stroke="url(#fur)" strokeWidth="25" strokeLinecap="round" />
      <path d={`M81 129 Q74 ${120 + tail * .45} 78 ${113 + tail}`} fill="none" stroke="#e4a255" strokeWidth="6" strokeLinecap="round" opacity=".7" />
      {/* haunch and rounded torso */}
      <path d={`M78 ${175 + crouch * 10} C94 131 165 122 213 150 C245 169 246 215 218 235 Q158 252 94 232 C74 218 67 195 78 ${175 + crouch * 10}Z`} fill="url(#fur)" />
      <path d="M114 155 Q128 166 119 189 M148 143 Q163 159 153 181 M183 147 Q197 160 190 179" fill="none" stroke="#9d552f" strokeWidth="10" strokeLinecap="round" opacity=".68" />
      <path d="M86 207 Q123 220 156 211" fill="none" stroke="#ffe0ad" strokeWidth="8" opacity=".58" />
      {/* back legs */}
      <path d="M93 205 Q79 222 89 244 Q97 253 126 248 Q139 242 124 228 L119 204Z" fill="#a95d32" />
      <path d="M173 207 Q167 229 181 247 Q193 253 220 245 Q230 238 211 225 L209 201Z" fill="#9a512e" />
      <ellipse cx="105" cy="249" rx="23" ry="8" fill="#edb578" /><ellipse cx="199" cy="249" rx="24" ry="8" fill="#edb578" />
      {/* far foreleg */}
      <path d="M192 176 Q226 187 231 218 L222 241 Q211 249 195 240 L193 220 Q179 202 174 192Z" fill="#ba6a37" />
      {/* neck bib */}
      <path d="M214 157 Q235 168 245 194 Q226 211 205 195 Q195 178 201 163Z" fill="#f3d2a0" />
      {/* reaching arm; its elbow bends as the paw rises */}
      <path d={`M211 177 Q${240 + reach * 38} ${187 - reach * 48} ${pawX - 16} ${pawY + 13}`} fill="none" stroke="url(#fur)" strokeWidth="27" strokeLinecap="round" />
      <path d={`M${pawX - 8} ${pawY + 12} Q${pawX + 5} ${pawY - 7} ${pawX + 23} ${pawY + 4} Q${pawX + 38} ${pawY + 12} ${pawX + 28} ${pawY + 28} Q${pawX + 9} ${pawY + 38} ${pawX - 7} ${pawY + 25}Z`} fill="#f3c88e" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${pawX + i * 8} ${pawY + 25} q4 5 7 0`} fill="none" stroke="#b9794a" strokeWidth="1.8" opacity=".8" />)}
      {/* head and cheek silhouette */}
      <path d={`M178 128 Q166 98 178 71 L203 45 Q211 39 219 52 L237 71 Q257 51 271 47 Q281 45 282 59 L282 92 Q299 110 289 140 Q281 170 249 175 Q211 177 187 154Z`} fill="url(#furLight)" />
      <path d="M178 122 Q168 95 180 69 L202 46 Q210 43 218 56 L228 82 Q207 73 191 93Z" fill="#a65731" />
      <path d="M237 77 Q261 49 276 49 Q283 51 280 65 L278 91 Q259 79 237 98Z" fill="#9e522e" />
      <path d="M187 72 L204 54 L212 83 Q198 81 187 91Z" fill="#d9877a" />
      <path d="M248 78 L271 56 L271 88 Q259 84 248 96Z" fill="#dc8b7a" />
      {/* classic tabby forehead markings */}
      <path d="M212 80 Q219 94 214 105 M229 76 Q235 91 230 103 M246 78 Q249 90 246 98" fill="none" stroke="#9a502e" strokeWidth="6" strokeLinecap="round" />
      {/* muzzle, nose, alert eyes; eye gaze follows the gecko */}
      <ellipse cx="229" cy="139" rx="41" ry="29" fill="#f5dbb6" />
      <ellipse cx="209" cy="116" rx="10" ry={blink ? 1.7 : 13} fill="#b8c678" />
      <ellipse cx={213 + reach * 2} cy="116" rx="2.7" ry={blink ? 1 : 9} fill="#18251e" />
      <circle cx={210 + reach * 2} cy="112" r="2.5" fill="white" />
      <ellipse cx="257" cy="115" rx="10" ry={blink ? 1.7 : 13} fill="#b8c678" />
      <ellipse cx={261 + reach * 2} cy="115" rx="2.7" ry={blink ? 1 : 9} fill="#18251e" />
      <circle cx={258 + reach * 2} cy="111" r="2.5" fill="white" />
      <path d="M220 137 Q228 132 236 137 Q234 146 228 147 Q222 145 220 137Z" fill="#ad6558" />
      <path d="M228 147 Q221 155 213 151 M228 147 Q236 155 244 150" fill="none" stroke="#53372c" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M211 143 L183 137 M212 150 L181 153 M244 143 L274 136 M244 150 L274 155" fill="none" stroke="#fff4df" strokeWidth="2" opacity=".9" />
      {/* chest and near foreleg, ending in the animated catching paw */}
      <path d="M184 159 Q168 181 174 216 Q181 239 203 235 Q216 231 206 213 L202 180 Q207 164 196 157Z" fill="#c1713c" />
      <path d={`M${pawX - 9} ${pawY + 24} q12 6 29 0`} fill="none" stroke="#fff0d5" strokeWidth="5" strokeLinecap="round" opacity=".78" />
      {/* coat flecks catch the sun on shoulders */}
      <path d="M117 163 Q123 157 129 162 M137 174 Q143 168 149 174 M158 155 Q163 151 168 156" fill="none" stroke="#ffd499" strokeWidth="3" strokeLinecap="round" opacity=".72" />
    </g>
  );
};

const Dust: React.FC<{ frame: number }> = ({ frame }) => <g opacity=".5">{Array.from({ length: 22 }, (_, i) => {
  const x = (i * 97 + Math.sin(frame / 57 + i) * 16 + 720) % 720;
  const y = (i * 71 - frame * (0.17 + (i % 3) * .08) + 1200) % 840;
  return <circle key={i} cx={x} cy={y} r={1 + (i % 3) * .6} fill="#fff5cb" opacity={.25 + (Math.sin(frame / 12 + i) + 1) * .3} />;
})}</g>;

export const CatCicak: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (seconds: number) => Math.round(seconds * fps);
  const stalk = interpolate(frame, [at(1.7), at(4.5)], [0, 115], { easing: Easing.inOut(Easing.quad), ...clamp });
  const crouch = interpolate(frame, [at(3.7), at(4.9), at(5.35)], [0, 1, 0], { easing: smooth, ...clamp });
  const leap = interpolate(frame, [at(5.25), at(5.85), at(6.45), at(7.65), at(8.05)], [0, 1, 1, .55, 0], { easing: Easing.bezier(.18, .85, .3, 1), ...clamp });
  const reach = interpolate(frame, [at(4.95), at(5.7), at(6.15), at(7.25), at(7.85)], [0, .08, 1, 1, .1], { easing: smooth, ...clamp });
  const catchBeat = spring({ frame: frame - at(6.05), fps, config: { damping: 11, stiffness: 145, mass: .72 } });
  const escape = interpolate(frame, [at(5), at(5.55), at(5.95), at(6.15)], [0, .18, 0, 0], { ...clamp });
  const geckoOpacity = interpolate(frame, [at(6.02), at(6.24), at(6.5)], [1, .3, 0], { ...clamp });
  const catX = 28 + stalk + leap * 18;
  const catY = 622 - leap * 166 + (frame > at(7.2) ? interpolate(frame, [at(7.2), at(8.3)], [0, 20], { ...clamp }) : 0);
  const title = interpolate(frame, [0, at(.7), at(2.6), at(3.3)], [0, 1, 1, 0], { easing: smooth, ...clamp });
  const endCard = spring({ frame: frame - at(8.05), fps, config: { damping: 18, stiffness: 92 } });
  const cameraScale = interpolate(frame, [0, at(5.3), at(6.15), at(10)], [1, 1.035, 1.09, 1.055], { easing: smooth, ...clamp });
  const beam = .21 + Math.sin(frame / 70) * .035;
  const pawLand = interpolate(frame, [at(6.05), at(6.16), at(6.32)], [0, 1, .7], { easing: smooth, ...clamp });
  const sceneLight = frame > at(5.1) && frame < at(6.45) ? .24 + catchBeat * .17 : .12;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#d7b48a", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <AbsoluteFill style={{ transform: `scale(${cameraScale})`, transformOrigin: "50% 55%" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 73% 27%, #777f68 0%, #596757 38%, #36443c 100%)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 0%, transparent 68.2%, #9a6845 68.3%, #71462f 100%)" }} />
        <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="floorWood" x2="0" y2="1"><stop stopColor="#a97951"/><stop offset="1" stopColor="#68432e"/></linearGradient>
            <linearGradient id="sunBeam" x2="1" y2="1"><stop stopColor="#ffe8b1" stopOpacity=".32"/><stop offset="1" stopColor="#f7bd6b" stopOpacity="0"/></linearGradient>
            <linearGradient id="fur" x1=".08" y1="0" x2=".88" y2="1"><stop stopColor="#f6bf76"/><stop offset=".42" stopColor="#d88848"/><stop offset="1" stopColor="#a9512f"/></linearGradient>
            <linearGradient id="furLight" x1=".2" y1="0" x2=".8" y2="1"><stop stopColor="#ffd69a"/><stop offset=".58" stopColor="#e99a55"/><stop offset="1" stopColor="#b75e35"/></linearGradient>
            <linearGradient id="geckoBody" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b1d88d"/><stop offset="1" stopColor="#4c996e"/></linearGradient>
            <linearGradient id="geckoHead" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d0e7a2"/><stop offset="1" stopColor="#67a979"/></linearGradient>
            <radialGradient id="windowGlow"><stop stopColor="#fff9dc" stopOpacity=".9"/><stop offset="1" stopColor="#fff3d0" stopOpacity="0"/></radialGradient>
            <radialGradient id="vignette"><stop offset=".55" stopColor="#101912" stopOpacity="0"/><stop offset="1" stopColor="#101912" stopOpacity=".58"/></radialGradient>
            <filter id="softShadow" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
            <filter id="blurLight"><feGaussianBlur stdDeviation="28"/></filter>
          </defs>
          {/* Large softbox window and crossbar */}
          <rect x="-30" y="74" width="218" height="384" rx="4" fill="#f2d7a7" opacity=".48" />
          <rect x="-17" y="88" width="190" height="352" fill="#c2c8ad" opacity=".54" />
          <path d="M78 88 V440 M-17 265 H173" stroke="#f8e7c5" strokeWidth="13" opacity=".83" />
          <ellipse cx="50" cy="225" rx="205" ry="260" fill="url(#windowGlow)" filter="url(#blurLight)" opacity=".75" />
          {/* angled late-afternoon shafts */}
          <path d="M108 0 L388 0 L610 889 L258 889Z" fill="url(#sunBeam)" opacity={beam} />
          <path d="M234 0 L302 0 L493 882 L385 882Z" fill="#ffe5aa" opacity={beam * .22} />
          {/* wall texture, baseboard, and floorboards */}
          <path d="M0 851 Q180 837 360 851 T720 848 V886 H0Z" fill="#bda17d" opacity=".6" />
          <path d="M0 882 H720 V1280 H0Z" fill="url(#floorWood)" />
          <path d="M0 883 H720" stroke="#d2a06d" strokeWidth="6" opacity=".65" />
          <path d="M0 1035 H720 M0 1184 H720 M172 884 V1035 M520 1035 V1184 M311 1184 V1280" fill="none" stroke="#543824" strokeWidth="3" opacity=".3" />
          {/* soft leaf shadows */}
          <g fill="#26382e" opacity=".18"><path d="M620 84 Q550 166 619 274 Q672 188 620 84Z"/><path d="M634 105 Q700 166 645 268 Q600 190 634 105Z"/><path d="M603 176 Q527 207 563 313 Q621 270 603 176Z"/></g>
          {/* sunlit patch on the wall */}
          <path d="M366 255 Q468 223 594 275 L558 698 Q445 672 334 712Z" fill="#ddc88e" opacity=".07" />
          {/* plant and terracotta pot */}
          <path d="M625 821 C614 746 628 672 625 603 M625 714 C579 682 570 640 588 620 C615 631 633 670 625 714 M626 762 C672 730 681 688 659 671 C636 686 621 717 626 762" fill="none" stroke="#51775b" strokeWidth="12" strokeLinecap="round" />
          <path d="M626 650 Q605 595 615 563 M626 687 Q653 628 666 617" fill="none" stroke="#6e9367" strokeWidth="5" strokeLinecap="round" />
          <path d="M577 829 H674 L658 907 H592Z" fill="#9e563e"/><ellipse cx="625" cy="830" rx="49" ry="12" fill="#cb7c55"/><path d="M592 872 Q625 887 662 871" fill="none" stroke="#733c30" strokeWidth="4" opacity=".45" />
          <Dust frame={frame} />
          {/* Gecko is poised high on the warm wall */}
          <Gecko frame={frame} x={553} y={571} opacity={geckoOpacity} escape={escape} />
          {/* Lunge glint and small camera-like bloom on the catch */}
          <circle cx="554" cy="566" r={19 + catchBeat * 50} fill="#fff6ce" opacity={sceneLight * (1 - pawLand * .7)} filter="url(#blurLight)" />
          <g opacity={pawLand * interpolate(frame, [at(6.2), at(6.8), at(7.2)], [1, .35, 0], { ...clamp }) * .48} transform="translate(552 570)"><circle r="48" fill="none" stroke="#ffe6ab" strokeWidth="3"/><circle r="68" fill="none" stroke="#ffe6ab" strokeWidth="1.5" opacity=".65"/></g>
          <Cat frame={frame} x={catX} y={catY} crouch={crouch} leap={leap} reach={reach} caught={pawLand} />
          {/* The little gecko reappears unharmed beside the resting paw in the final beat. */}
          <g transform={`translate(${catX + 303} ${catY + 204}) scale(.43)`} opacity={interpolate(frame, [at(7.45), at(7.9)], [0, 1], { ...clamp })}>
            <Gecko frame={frame} x={0} y={0} opacity={1} escape={0} />
          </g>
          <rect width="720" height="1280" fill="url(#vignette)" pointerEvents="none" />
          {/* warm lens flare */}
          <circle cx="-10" cy="211" r="150" fill="#fff4c9" opacity={.035 + .02 * Math.sin(frame / 22)} filter="url(#blurLight)" />
        </svg>
      </AbsoluteFill>
      {/* restrained, film-like typography */}
      <div style={{ position: "absolute", top: 91, width: "100%", textAlign: "center", opacity: title, color: "#fff3d7", textShadow: "0 3px 22px rgba(17,26,20,.65)", letterSpacing: 5 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>GOLDEN HOUR · THE HUNT</div>
        <div style={{ marginTop: 13, fontSize: 48, fontWeight: 900, letterSpacing: 1 }}>MISI CICAK</div>
        <div style={{ margin: "15px auto 0", width: 54, height: 2, background: "#f1ca81", transform: `scaleX(${title})` }} />
      </div>
      <div style={{ position: "absolute", bottom: 76, left: 48, right: 48, textAlign: "center", opacity: interpolate(endCard, [0, 1], [0, 1], clamp), transform: `translateY(${interpolate(endCard, [0, 1], [18, 0], clamp)}px)` }}>
        <span style={{ display: "inline-block", padding: "14px 24px", border: "1px solid rgba(255,239,206,.46)", borderRadius: 28, color: "#fff4dd", background: "rgba(35,43,34,.54)", backdropFilter: "blur(5px)", fontSize: 16, fontWeight: 700, letterSpacing: 2 }}>THE LITTLE HUNTER · 16:03</span>
      </div>
      {/* Fully local audio: sourced CC0 foley plus synthesized cat vocalizations. */}
      <Sequence from={at(.18)}><Audio src={staticFile("audio/sfx/roomtone.ogg")} volume={.10} /></Sequence>
      <Sequence from={at(1.9)}><Audio src={staticFile("audio/sfx/purr.wav")} volume={.24} /></Sequence>
      <Sequence from={at(2.8)}><Audio src={staticFile("audio/sfx/tick.ogg")} volume={.20} /></Sequence>
      <Sequence from={at(4.75)}><Audio src={staticFile("audio/sfx/meow.wav")} volume={.60} /></Sequence>
      <Sequence from={at(5.12)}><Audio src={staticFile("audio/sfx/whoosh.ogg")} volume={.38} /></Sequence>
      <Sequence from={at(6.03)}><Audio src={staticFile("audio/sfx/impact.ogg")} volume={.34} /></Sequence>
      <Sequence from={at(7.22)}><Audio src={staticFile("audio/sfx/purr.wav")} volume={.16} /></Sequence>
      <Sequence from={at(8.35)}><Audio src={staticFile("audio/sfx/ding.ogg")} volume={.14} /></Sequence>
    </AbsoluteFill>
  );
};
