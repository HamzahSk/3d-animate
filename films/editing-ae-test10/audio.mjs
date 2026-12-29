// Audio original tersintesis penuh (bukan lagu referensi):
// pop beat 115 BPM, progresi C-G-Am-F, + SFX sinkron kejadian visual.
// Deterministik: noise dari LCG ber-seed tetap.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const SR = 44100, DUR = 10, N = SR * DUR;
const L = new Float64Array(N), R = new Float64Array(N);
let seed = 123456789;
const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x40000000 - 1; };
const add = (t, v, pan = 0) => {
  const i = Math.round(t * SR); if (i < 0 || i >= N) return;
  L[i] += v * (1 - Math.max(0, pan) * 0.6);
  R[i] += v * (1 - Math.max(0, -pan) * 0.6);
};
const tone = (t0, dur, f0, f1, amp, type = 'sine', pan = 0, attack = 0.005) => {
  let phase = 0;
  for (let s = 0; s < dur * SR; s++) {
    const x = s / (dur * SR), t = t0 + s / SR;
    const f = f0 * Math.pow(f1 / f0, x);
    phase += 2 * Math.PI * f / SR;
    let v = type === 'sine' ? Math.sin(phase)
      : type === 'tri' ? 2 / Math.PI * Math.asin(Math.sin(phase))
      : Math.tanh(2.2 * Math.sin(phase));
    const env = Math.min(1, s / (attack * SR)) * Math.pow(1 - x, 1.6);
    add(t, v * amp * env, pan);
  }
};
const noiseBurst = (t0, dur, amp, hp = 0.6, pan = 0, sweep = null) => {
  let prev = 0, lp = 0;
  for (let s = 0; s < dur * SR; s++) {
    const x = s / (dur * SR), t = t0 + s / SR;
    const white = noise();
    let v;
    if (sweep) { // whoosh: bandpass kasar dengan koefisien menyapu
      const a = sweep[0] + (sweep[1] - sweep[0]) * x;
      lp += a * (white - lp); v = (lp - prev) * 3.2; prev = lp;
    } else { v = white - hp * prev; prev = white; }
    const env = Math.sin(Math.PI * Math.min(1, x)) ** 1.5;
    add(t, v * amp * env, pan);
  }
};

const BPM = 115, BEAT = 60 / BPM, BAR = BEAT * 4;
// C - G - Am - F (root, chord tones)
const CHORDS = [
  { root: 130.81, tones: [261.63, 329.63, 392.00, 523.25] },
  { root: 98.00,  tones: [246.94, 293.66, 392.00, 493.88] },
  { root: 110.00, tones: [261.63, 329.63, 440.00, 523.25] },
  { root: 87.31,  tones: [220.00, 261.63, 349.23, 440.00] },
];
for (let bar = 0; bar * BAR < DUR; bar++) {
  const ch = CHORDS[bar % 4], t0 = bar * BAR;
  // pad lembut
  for (const f of ch.tones.slice(0, 3))
    tone(t0, Math.min(BAR, DUR - t0), f, f, 0.028, 'tri', (f % 3 - 1) * 0.3, 0.25);
  for (let b = 0; b < 4; b++) {
    const tb = t0 + b * BEAT; if (tb >= DUR) break;
    tone(tb, 0.24, 128, 44, 0.85);                              // kick
    if (b % 2 === 1) noiseBurst(tb, 0.16, 0.30, 0.35);          // clap/snare
    for (let e = 0; e < 2; e++) {                               // hat 8th
      const th = tb + e * BEAT / 2;
      noiseBurst(th, 0.045, e ? 0.10 : 0.15, 0.92, e ? 0.25 : -0.25);
      tone(th, 0.20, ch.root * (e ? 2 : 1), ch.root * (e ? 2 : 1), 0.20, 'tri'); // bass
    }
    // pluck arpeggio 16th
    for (let s16 = 0; s16 < 4; s16++) {
      const tp = tb + s16 * BEAT / 4;
      const f = ch.tones[(b * 4 + s16 * 2 + bar) % 4] * 2;
      tone(tp, 0.16, f, f, 0.055, 'sine', ((s16 % 3) - 1) * 0.35);
    }
  }
}
// melodi hook sederhana (original) di atas beat
[[0.0, 659.25], [0.52, 783.99], [1.04, 659.25], [1.57, 587.33],
 [2.09, 523.25], [2.61, 587.33], [3.13, 783.99], [3.65, 880.00],
 [4.17, 783.99], [4.70, 659.25], [5.22, 587.33], [5.74, 659.25],
 [6.26, 698.46], [6.78, 880.00], [7.30, 1046.50], [7.83, 880.00],
 [8.35, 783.99], [8.87, 659.25], [9.39, 587.33]].forEach(([t, f]) =>
  tone(t, 0.34, f, f, 0.075, 'tri', 0.1));

/* SFX sinkron visual */
tone(1.55, 0.35, 1318.5, 1318.5, 0.16); tone(1.68, 0.45, 1975.5, 1975.5, 0.13); // notif ding
noiseBurst(2.10, 0.85, 0.34, 0, -0.2, [0.02, 0.35]);        // whoosh whip ke UI
[2.55, 2.95, 3.35, 3.75].forEach((t, i) =>
  tone(t, 0.16, 620 + i * 140, 240 + i * 60, 0.22, 'sine', -0.3 + i * 0.2)); // pop kata
noiseBurst(5.70, 1.05, 0.40, 0, 0.15, [0.015, 0.42]);       // whoosh menembus Follow
tone(5.95, 0.12, 900, 300, 0.18);                            // klik tombol membelah
[7.80, 8.32, 8.85, 9.37].forEach(t => {                      // shutter polaroid
  noiseBurst(t, 0.035, 0.34, 0.85); noiseBurst(t + 0.07, 0.05, 0.26, 0.8);
});
[9.55, 9.68, 9.81].forEach((t, i) => tone(t, 0.3, 1568 * Math.pow(1.335, i), 1568 * Math.pow(1.335, i), 0.07)); // sparkle akhir

// fade in/out sangat pendek + soft clip + gain master
const MASTER = 0.80;
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fade = Math.min(1, t / 0.03) * Math.min(1, (DUR - t) / 0.25);
  const l = Math.tanh(L[i] * MASTER) * fade, r = Math.tanh(R[i] * MASTER) * fade;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), i * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), i * 4 + 2);
}
const out = process.argv[2] || 'out/audio.wav';
mkdirSync(dirname(out), { recursive: true });
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVE', 8);
header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
writeFileSync(out, Buffer.concat([header, pcm]));
console.log('audio ->', out);
