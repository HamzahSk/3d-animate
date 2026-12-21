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

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Gecko: React.FC<{ x: number; y: number; frame: number; fps: number; opacity: number }> = ({ x, y, frame, fps, opacity }) => {
  const wiggle = Math.sin((frame / fps) * 10) * 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${wiggle})`} opacity={opacity}>
      <path d="M-28 2 C-53 -2 -63 -19 -78 -12 C-91 -6 -83 10 -71 7 C-60 4 -65 -5 -73 -4" fill="none" stroke={theme.colors.gecko} strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="-4" cy="0" rx="31" ry="17" fill={theme.colors.gecko} />
      <ellipse cx="19" cy="-3" rx="17" ry="14" fill={theme.colors.geckoLight} />
      <circle cx="27" cy="-9" r="4" fill={theme.colors.ink} />
      <circle cx="28" cy="-10" r="1.4" fill={theme.colors.cream} />
      <path d="M-16 -8 Q-29 -25 -38 -18 M-9 12 Q-26 27 -35 18 M5 -12 Q12 -29 22 -21 M10 13 Q20 28 31 20" fill="none" stroke={theme.colors.gecko} strokeWidth="7" strokeLinecap="round" />
      <circle cx="-39" cy="-18" r="4" fill={theme.colors.geckoLight} />
      <circle cx="-36" cy="19" r="4" fill={theme.colors.geckoLight} />
      <circle cx="23" cy="-21" r="4" fill={theme.colors.geckoLight} />
      <circle cx="32" cy="20" r="4" fill={theme.colors.geckoLight} />
    </g>
  );
};

const Cat: React.FC<{ x: number; y: number; frame: number; fps: number; reach: number; pounce: number }> = ({ x, y, frame, fps, reach, pounce }) => {
  const blinkPeriod = Math.round((88 / 30) * fps);
  const blink = frame % blinkPeriod > Math.round((82 / 30) * fps) && frame % blinkPeriod < Math.round((86 / 30) * fps);
  const tailSway = Math.sin((frame / fps) * 3.75) * 7;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-12 * pounce} 132 140)`}>
      <ellipse cx="120" cy="221" rx="116" ry="14" fill="#523C2C" opacity={0.16 + pounce * 0.08} transform={`scale(${1 - pounce * 0.18} 1)`} />
      <path d={`M76 161 C47 171 39 150 49 ${121 + tailSway} C57 98 84 108 72 126 C63 139 54 133 55 127`} fill="none" stroke={theme.colors.furDark} strokeWidth="18" strokeLinecap="round" />
      <path d="M68 160 C92 126 150 123 177 151 C194 169 188 202 165 211 L89 210 C65 199 57 178 68 160 Z" fill={theme.colors.fur} />
      <path d="M85 145 Q99 156 91 177 M113 135 Q126 148 117 164 M145 140 Q155 151 147 164" fill="none" stroke={theme.colors.furDark} strokeWidth="9" strokeLinecap="round" opacity="0.75" />
      <path d="M79 184 Q72 203 79 218 L104 218 Q112 211 104 199 L105 180 Z" fill={theme.colors.furDark} />
      <path d="M131 186 Q126 203 134 218 L160 218 Q168 211 159 198 L161 179 Z" fill={theme.colors.furDark} />
      <ellipse cx="90" cy="219" rx="20" ry="8" fill={theme.colors.furLight} />
      <ellipse cx="147" cy="219" rx="21" ry="8" fill={theme.colors.furLight} />
      <path d={`M168 155 Q${202 + reach * 22} ${151 - reach * 4} ${210 + reach * 47} ${157 - reach * 10}`} fill="none" stroke={theme.colors.fur} strokeWidth="23" strokeLinecap="round" />
      <ellipse cx={211 + reach * 47} cy={157 - reach * 10} rx="17" ry="13" fill={theme.colors.furLight} />
      <path d="M174 165 Q188 182 184 202 L175 216" fill="none" stroke={theme.colors.furDark} strokeWidth="17" strokeLinecap="round" />
      <ellipse cx="174" cy="216" rx="18" ry="8" fill={theme.colors.furLight} />
      <path d="M141 106 L143 61 Q145 50 155 60 L179 86 Z" fill={theme.colors.furDark} />
      <path d="M203 86 L231 58 Q241 51 242 64 L241 107 Z" fill={theme.colors.furDark} />
      <path d="M150 91 L151 70 L166 88 Z M215 85 L233 68 L233 97 Z" fill="#EFA7A0" />
      <ellipse cx="193" cy="119" rx="54" ry="46" fill={theme.colors.furLight} />
      <ellipse cx="192" cy="124" rx="45" ry="37" fill={theme.colors.fur} />
      <path d="M151 119 Q155 83 191 81 Q226 82 233 112 Q215 99 202 105 Q184 95 169 111 Z" fill={theme.colors.furDark} opacity="0.85" />
      <ellipse cx="177" cy="117" rx="5" ry={blink ? 1.5 : 7} fill={theme.colors.ink} />
      <ellipse cx="211" cy="117" rx="5" ry={blink ? 1.5 : 7} fill={theme.colors.ink} />
      <ellipse cx="194" cy="134" rx="18" ry="13" fill="#F9D6AA" />
      <path d="M190 129 Q194 126 198 129 Q197 135 194 136 Q191 134 190 129" fill={theme.colors.furDark} />
      <path d="M194 136 Q190 143 184 139 M194 136 Q198 143 204 139" fill="none" stroke={theme.colors.ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M179 136 L157 132 M179 141 L156 144 M207 136 L229 131 M208 141 L231 145" stroke={theme.colors.cream} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
    </g>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity: 0.055,
      mixBlendMode: "multiply",
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.32'/%3E%3C/svg%3E\")",
      backgroundPosition: `${(frame * 5) % 180}px ${(frame * 7) % 180}px`,
    }}
  />
);

export const CatCicak: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frameAt = (seconds: number) => Math.round(seconds * fps);
  const stalk = interpolate(frame, [frameAt(0.83), frameAt(2.13)], [0, 14], { easing: theme.ease.inOut, ...clamp });
  const pounce = interpolate(frame, [frameAt(2.17), frameAt(2.77)], [0, 1], { easing: theme.ease.out, ...clamp });
  const settle = interpolate(frame, [frameAt(2.8), frameAt(3.43)], [1, 0], { easing: theme.ease.out, ...clamp });
  const catX = 55 + stalk + pounce * 240;
  const catY = 652 - pounce * 218 + settle * 8;
  const reach = interpolate(frame, [frameAt(2.1), frameAt(2.6), frameAt(2.87), frameAt(3.73)], [0, 0.15, 1, 0.8], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp });
  const geckoOpacity = interpolate(frame, [frameAt(2.6), frameAt(2.9), frameAt(3.0), frameAt(3.67)], [1, 1, 0.18, 0.12], { ...clamp });
  const hit = spring({ frame: frame - frameAt(83 / 30), fps, config: theme.spring.playful });
  const titleIn = spring({ frame: frame - frameAt(8 / 30), fps, config: theme.spring.smooth });
  const titleOut = interpolate(frame, [frameAt(52 / 30), frameAt(68 / 30)], [1, 0], { easing: theme.ease.in, ...clamp });
  const finalIn = spring({ frame: frame - frameAt(112 / 30), fps, config: theme.spring.playful });
  const finalOut = interpolate(frame, [frameAt(5.5), frameAt(5.93)], [1, 0], { easing: theme.ease.in, ...clamp });
  const pulse = 1 + Math.sin((frame / fps) * 3.75) * 0.025;
  const vignette = "radial-gradient(ellipse at 50% 45%, transparent 48%, rgba(73, 47, 29, 0.18) 100%)";

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.wall, overflow: "hidden", fontFamily: theme.fonts.body }}>
      {/* 1. A soft, shifting wall-and-floor mesh: the illustration's background layer. */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 20% 15%, #fff8e9 0%, transparent 38%), radial-gradient(ellipse at 88% 42%, #e6d4b8 0%, transparent 34%), linear-gradient(180deg, #f5ead6 0%, #efe0c8 70%, #c99569 70%, #b98259 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.23, backgroundImage: "radial-gradient(#b58d64 0.8px, transparent 0.8px)", backgroundSize: "28px 28px" }} />

      {/* 2. Room details and characters. */}
      <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d5a576"/><stop offset="1" stopColor="#b98259"/></linearGradient>
          <linearGradient id="sun" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff2c9" stopOpacity=".6"/><stop offset="1" stopColor="#fff2c9" stopOpacity="0"/></linearGradient>
        </defs>
        <path d="M0 882 H720 V1280 H0 Z" fill="url(#floor)" />
        <path d="M0 881 H720" stroke="#9f704d" strokeWidth="7" opacity=".45" />
        <path d="M0 1040 H720 M0 1190 H720 M175 882 V1040 M515 1040 V1190 M320 1190 V1280" stroke="#9d714f" strokeWidth="3" opacity=".24" />
        <path d="M410 0 L680 0 L510 880 L250 880 Z" fill="url(#sun)" opacity=".6" />
        <path d="M45 120 H205 V355 H45 Z" fill="#fff6e8" opacity=".55" />
        <path d="M55 130 H195 V345 H55 Z" fill="#d8e0d6" opacity=".65" />
        <path d="M124 130 V345 M55 238 H195" stroke="#fff9ed" strokeWidth="11" opacity=".85" />
        <path d="M0 850 Q90 814 180 850 T360 850 T540 850 T720 850 V883 H0 Z" fill="#e7d4b9" opacity=".65" />
        <path d="M614 845 C612 781 621 720 620 672 M618 736 C573 717 568 684 585 663 C610 669 624 699 618 736 M618 789 C663 771 675 738 658 716 C633 723 617 752 618 789" fill="none" stroke="#527b5d" strokeWidth="13" strokeLinecap="round" />
        <ellipse cx="620" cy="849" rx="56" ry="15" fill="#a8664e" />
        <path d="M575 841 H665 L653 900 H588 Z" fill="#bd775b" />
        <path d="M574 841 Q620 828 666 841 Q665 851 620 855 Q577 852 574 841" fill="#d88d6b" />

        <Gecko x={554} y={554} frame={frame} fps={fps} opacity={geckoOpacity} />

        {/* Quick, soft action rays are staggered around the catch rather than a violent impact. */}
        <g transform={`translate(567 553) scale(${hit * (1 - settle * 0.35)})`} opacity={interpolate(frame, [frameAt(80 / 30), frameAt(85 / 30), frameAt(103 / 30), frameAt(112 / 30)], [0, 1, 1, 0], { ...clamp })}>
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -43 V-61" transform={`rotate(${i * 45})`} stroke={theme.colors.accent} strokeWidth="6" strokeLinecap="round" />)}
          <circle r="35" fill="none" stroke={theme.colors.accent} strokeWidth="3" opacity=".55" />
        </g>

        <Cat x={catX} y={catY} frame={frame} fps={fps} reach={reach} pounce={pounce} />
      </svg>

      {/* 3. Titles and kinetic type, each with a small multi-property entrance. */}
      <div style={{ position: "absolute", top: 88, left: 62, right: 62, opacity: titleIn * titleOut, transform: `translateY(${interpolate(titleIn, [0, 1], [24, 0], clamp)}px) scale(${interpolate(titleIn, [0, 1], [0.94, 1], clamp)})`, textAlign: "center" }}>
        <div style={{ color: theme.colors.furDark, fontSize: 22, fontWeight: 800, letterSpacing: 5, marginBottom: 15 }}>RUMAH — PUKUL 16:03</div>
        <div style={{ color: theme.colors.ink, fontSize: 57, fontWeight: 900, letterSpacing: -2, lineHeight: 0.98 }}>MISI: CICAK</div>
        <div style={{ margin: "18px auto 0", width: 78, height: 7, borderRadius: 9, background: theme.colors.accent, transform: `scaleX(${titleIn})` }} />
      </div>

      <div style={{ position: "absolute", top: 490, right: 56, padding: "12px 18px", borderRadius: 24, background: "rgba(255,249,239,.74)", color: theme.colors.gecko, fontSize: 18, fontWeight: 800, letterSpacing: 1.4, opacity: interpolate(frame, [frameAt(31 / 30), frameAt(40 / 30), frameAt(70 / 30), frameAt(81 / 30)], [0, 1, 1, 0], { ...clamp }), transform: `translateY(${interpolate(frame, [frameAt(31 / 30), frameAt(40 / 30)], [12, 0], { easing: theme.ease.out, ...clamp })}px)` }}>TARGET TERDETEKSI</div>

      <div style={{ position: "absolute", top: 490, left: 185, color: theme.colors.accent, fontSize: 31, fontWeight: 900, letterSpacing: 2, opacity: interpolate(frame, [frameAt(83 / 30), frameAt(89 / 30), frameAt(113 / 30), frameAt(122 / 30)], [0, 1, 1, 0], { ...clamp }), transform: `scale(${interpolate(frame, [frameAt(83 / 30), frameAt(89 / 30)], [0.65, 1], { easing: theme.ease.out, ...clamp })}) rotate(-8deg)` }}>TAP!</div>

      {/* A simple, friendly end beat. */}
      <div style={{ position: "absolute", left: 48, right: 48, bottom: 55, textAlign: "center", opacity: finalIn * finalOut, transform: `translateY(${interpolate(finalIn, [0, 1], [28, 0], clamp)}px) scale(${interpolate(finalIn, [0, 1], [0.92, 1], clamp) * pulse})` }}>
        <div style={{ display: "inline-block", padding: "19px 28px 22px", borderRadius: 24, background: theme.colors.cream, boxShadow: "0 12px 38px rgba(77,49,30,.16)" }}>
          <div style={{ color: theme.colors.ink, fontSize: 38, lineHeight: 1.1, fontWeight: 900, letterSpacing: -1 }}>CICAK TERTANGKAP!</div>
          <div style={{ marginTop: 9, color: theme.colors.furDark, fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>Naluri pemburu — misi selesai</div>
        </div>
      </div>

      {/* 4/5. Warm grade + vignette and grain sit above all content. */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(135deg, rgba(255,239,213,.08), transparent 48%, rgba(122,77,44,.09))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: vignette }} />
      <Grain frame={frame} />

      {/* Local CC0 SFX from the installed sound-effects skill; no remote audio. */}
      <Sequence from={frameAt(0.18)}><Audio src={staticFile("audio/sfx/pop.ogg")} volume={0.32} /></Sequence>
      <Sequence from={frameAt(1.08)}><Audio src={staticFile("audio/sfx/tick.ogg")} volume={0.2} /></Sequence>
      <Sequence from={frameAt(2.0)}><Audio src={staticFile("audio/sfx/whoosh.ogg")} volume={0.42} /></Sequence>
      <Sequence from={frameAt(2.75)}><Audio src={staticFile("audio/sfx/impact.ogg")} volume={0.38} /></Sequence>
      <Sequence from={frameAt(3.75)}><Audio src={staticFile("audio/sfx/ding.ogg")} volume={0.28} /></Sequence>
    </AbsoluteFill>
  );
};
