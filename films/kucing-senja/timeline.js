// Kucing Senja — one timeline drives the picture, the score, the foley and the subtitles.
// Style: Silhouette Rhythm (styles/silhouette-rhythm in the Lemo-Opuscar library).
// 24 s · 30 fps · 1920×1080 · 100 BPM (1 beat = 0.6 s, 40 beats).

export const DUR = 24.0;
export const FPS = 30;
export const BEAT = 0.6;

// Sections: [id, t0, t1, skyPhase] — skyPhase 0 = gold, 1 = violet.
export const SECS = [
  ['title', 0.0, 2.4, 0.00],
  ['walk', 2.4, 9.6, 0.16],
  ['stalk', 9.6, 13.2, 0.34],
  ['freeze', 13.2, 14.4, 0.44],
  ['pounce', 14.4, 15.6, 0.50],
  ['splash', 15.6, 16.8, 0.56],
  ['catch', 16.8, 18.6, 0.63],
  ['cross', 18.6, 22.8, 0.80],
  ['end', 22.8, 24.0, 0.94],
];

// Subtitles (burned in, lower left, on the dark water). Hold >= max(1.8, chars/15 + 1.5).
export const CUES = [
  { id: 'c1', t0: 1.2, t1: 5.0, text: 'Pada senja, di tepi air yang tenang,' },
  { id: 'c2', t0: 5.4, t1: 9.6, text: 'seekor kucing berjalan menyusuri tepian.' },
  { id: 'c3', t0: 10.2, t1: 14.2, text: 'Ia berhenti. Sesuatu bergerak di air.' },
  { id: 'c4', t0: 16.0, t1: 20.2, text: 'Dengan satu lompatan, ia menangkapnya.' },
  { id: 'c5', t0: 20.8, t1: 23.8, text: 'Dan senja pun berakhir.' },
];

// On-screen title words (the book's title, landing on the beat).
export const TITLE = [
  { id: 't1', t0: 0.0, t1: 2.7, text: 'KUCING' },
  { id: 't2', t0: 0.6, t1: 2.7, text: 'SENJA' },
];

// Footfalls: ripples on the waterline. x is filled in by the page from the pose.
export const FOOTFALLS = [];
for (let b = 4; b <= 15; b++) FOOTFALLS.push(b * BEAT);      // walk
for (let b = 16; b <= 21; b++) FOOTFALLS.push(b * BEAT);     // stalk, slow
for (let b = 31; b <= 38; b++) FOOTFALLS.push(b * BEAT);     // cross

export const FISH_LEAP = { t0: 13.9, t1: 15.25, x: 0.52 };  // a fish jumps; the cat is already coiled
export const CATCH_T = 15.25;
export const SPLASH_T = 15.6;
export const HIT_T = 13.2;                                   // the freeze lands on this beat

// —— Score. One event per note: {t, f, d, g, k, pan} ——
// k: marimba | bass | shaker | drone | shimmer
const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0,
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5,
};
const ev = [];
const note = (t, f, d, g, k, pan = 0) => ev.push({ t: +t.toFixed(3), f, d, g, k, pan });

// title — four sparse marimba notes, one per beat
note(0.0, N.E5, 1.4, 0.42, 'marimba', -0.25);
note(0.6, N.C5, 1.4, 0.38, 'marimba', 0.10);
note(1.2, N.G4, 1.6, 0.36, 'marimba', -0.10);
note(1.8, N.A4, 1.8, 0.34, 'marimba', 0.22);

// walk — three bars of 4 beats: C5 _ G4 A4, shaker on the off-beats, bass on the bar
const walkBars = [4, 8, 12];
for (const bar of walkBars) {
  const t0 = bar * BEAT;
  note(t0, N.C5, 1.0, 0.34, 'marimba', -0.15);
  note(t0 + 2 * BEAT, N.G4, 1.0, 0.30, 'marimba', 0.05);
  note(t0 + 3 * BEAT, N.A4, 1.2, 0.30, 'marimba', 0.18);
  note(t0, N.C3, 1.8, 0.30, 'bass', 0.0);
  for (let b = 0; b < 4; b++) note(t0 + b * BEAT + BEAT / 2, 0, 0.06, 0.11, 'shaker', (b % 2 ? 0.35 : -0.35));
}

// stalk — a low drone and three falling notes, one every two beats
note(9.6, N.C3, 3.6, 0.20, 'drone', 0.0);
note(9.6, N.E4, 1.2, 0.20, 'marimba', -0.30);
note(10.8, N.D4, 1.2, 0.18, 'marimba', 0.20);
note(12.0, N.C4, 1.6, 0.18, 'marimba', -0.10);
note(12.6, N.G3, 1.6, 0.16, 'marimba', 0.28);

// freeze (13.2–14.4): the music is cut dead. Only the hit at 13.2, in the foley.

// pounce — a rising figure, then the splash
note(14.4, N.G4, 0.5, 0.26, 'marimba', -0.20);
note(14.7, N.C5, 0.5, 0.28, 'marimba', 0.05);
note(15.0, N.E5, 0.8, 0.30, 'marimba', 0.20);

// catch — a small three-note motif
note(16.8, N.E5, 0.8, 0.28, 'marimba', -0.15);
note(17.4, N.G5, 0.8, 0.28, 'marimba', 0.10);
note(18.0, N.C6, 1.4, 0.30, 'marimba', 0.0);

// cross — the fullest passage: melody, bass, shaker
const crossBars = [31, 35];
for (const bar of crossBars) {
  const t0 = bar * BEAT;
  note(t0, N.E5, 0.9, 0.30, 'marimba', -0.20);
  note(t0 + BEAT, N.D5, 0.9, 0.26, 'marimba', 0.05);
  note(t0 + 2 * BEAT, N.C5, 0.9, 0.28, 'marimba', 0.20);
  note(t0 + 3 * BEAT, N.G4, 1.1, 0.26, 'marimba', -0.05);
  note(t0, N.C3, 1.6, 0.26, 'bass', 0.0);
  note(t0 + 2 * BEAT, N.G3, 1.6, 0.22, 'bass', 0.0);
  for (let b = 0; b < 4; b++) note(t0 + b * BEAT + BEAT / 2, 0, 0.06, 0.10, 'shaker', (b % 2 ? 0.35 : -0.35));
}
note(37 * BEAT, N.A4, 1.2, 0.26, 'marimba', 0.15);

// end — one long note and a tail
note(22.8, N.C5, 2.6, 0.32, 'marimba', 0.0);
note(22.8, N.C6, 2.6, 0.18, 'shimmer', 0.0);

export const SCORE = ev;
