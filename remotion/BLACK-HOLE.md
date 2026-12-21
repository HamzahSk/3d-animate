# Black Hole — Apa yang Terjadi Jika Kita Jatuh ke Dalamnya?

Remotion composition `BlackHoleVideo`: 1080×1920, portrait 9:16, 30 fps, 2,700 frames / 90 seconds. It is built from animated SVG/React scenes (not a slide deck): a relativistic-looking accretion-ring visualization, lensing paths, moving camera scale, tidal-force diagram, horizon-crossing probe, star field, scene transitions, labels, and Indonesian closed captions.

## Render

```bash
cd remotion
npm ci
npm run typecheck
npm run render:blackhole
npm run normalize:blackhole
```

The final file is `remotion/out/black-hole-what-happens.mp4`. `scripts/normalize-black-hole-audio.mjs` measures the rendered mix, then applies FFmpeg two-pass loudness normalization toward -16 LUFS / -4.5 dBTP to leave AAC encoding headroom. The local space-score generator is deterministic and uses only Python's standard library:

```bash
python3 scripts/create-space-score.py
```

## Audio

- Six Indonesian documentary voice-over clips are in `public/audio/voice/`, paced together at 1.4× using pitch-preserving FFmpeg tempo adjustment so narration fits the short. Subtitle cue boundaries are in `src/scenes/BlackHole.tsx`.
- `public/audio/music/black-hole-score.wav` is an original 90-second, locally synthesized ambient score; it contains no samples or external music.
- CC0 foley is copied from the repository's local Barty-Bart/motion-graphics sound-effects bundle, with attribution and source licenses recorded in its bundled `sfx/manifest.json`:
  - Opening riser: Xinematix, [Freesound 396161](https://freesound.org/people/Xinematix/sounds/396161/), CC0 1.0.
  - Deep impact: Kinoton, [Freesound 347561](https://freesound.org/people/Kinoton/sounds/347561/), CC0 1.0.
  - Swoosh: Shinplaster, [Freesound 264777](https://freesound.org/people/Shinplaster/sounds/264777/), CC0 1.0.
  - Transition whoosh: florianreichelt, [Freesound 683101](https://freesound.org/people/florianreichelt/sounds/683101/), CC0 1.0.

No runtime sound downloads or ElevenLabs calls are used. The voice-over is the generated narration requested for this deliverable; music and effects are local assets.

## Science notes

The narration distinguishes stellar-mass from supermassive black holes: tidal forces can become destructive outside the horizon for smaller holes, while a sufficiently massive hole can have gentler tidal gradients at its horizon. The distant-observer redshift/fading description is kept distinct from the infaller's finite proper-time crossing. A singularity is described as a prediction of classical general relativity, not a confirmed account of what is physically inside; quantum gravity remains unresolved.
