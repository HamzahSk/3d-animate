# Storyboard + Shot List — Test Hybrid 2.5D "Kentongan Biru" (10 detik)

Format: 720×1280 (9:16), 30 fps, 10 detik (test pipeline; episode penuh 45–75 dtk).
Skill: `animasi-stickman-3d` (karakter 2D datar di dunia 3D, kamera one-take tidak
pernah diam, caption 1–2 kata, HyperFrames HTML + Three.js) dengan adaptasi Aza:
**desain karakter beda** — anak 2D gaya anime hoodie teal + ransel oranye + kucing
tabby oranye, bukan stickman. Background pos ronda low-poly 3D senja, lampu hangat,
kentongan biru tergantung, langit berbintang + bulan sabit, jalan tanah kampung.

Gambar storyboard: `hybrid-storyboard-10s.png` (5 panel, angle beda nyata tiap panel).

## Shot list

Satuan kamera meter, karakter tinggi ±2. Transisi antar-shot = gerak kamera
fly-through/orbit 0,35–0,45 dtk, tanpa hard cut. Caption di y ≈ 70%.

| Waktu | Narasi / caption | Lokasi | Posisi kamera → target | FOV | Aksi karakter | Ekspresi | Pencahayaan | Transisi | SFX |
|---|---|---|---|---|---|---|---|---|---|
| 0–2 dtk | "Senja tiba" | Jalan kampung + pos ronda | Wide high angle crane turun (−2,4; 8,6; 14,5) → (−1,0; 5,2; 11), target pos ronda | 64→58 | Anak + kucing kecil jalan di jalan tanah | Santai | Senja #ffb070 rendah, lampu pos menyala, langit gradasi + bintang | Awal one-take | Jangkrik, ambience malam |
| 2–5 dtk | "Pulang yuk" / "Sebentar lagi" | Jalan tanah depan pos | Fly-through jatuh ke low angle tanah (−3,4; 0,42; 6,4), tracking samping → (0,9; 0,62; 5,4), foreground rumput/batu parallax | 63→60 | Jalan masuk dari kiri, kaki gerak, bobbing, lengan ayun | Senyum | Lampu hangat dari kanan, bayangan kontak | Fly-through 0,45 dtk dari crane | Langkah pelan |
| 5–7 dtk | "TOK! TOK!" / "Bunyi sendiri?!" | Depan pos ronda | Whip naik ke close-up (1,15; 2,25; 4,7) push-in → (1,5; 2,12; 3,75), target kentongan | 40 | Berhenti mendadak, badan melonjak, kucing menoleh | Kaget: mata bulat, mulut O, speed lines + tanda seru | Lampu hangat, kentongan berayun keras | Whip 0,35 dtk | Kentongan TOK ×2 |
| 7–9 dtk | "Siapa itu?" | Samping pos ronda | Orbit ke over-the-shoulder (−1,7; 2,55; 6,3) push-in → (−0,45; 2,3; 4,75), bahu/kepala anak besar kiri bawah, kentongan di tengah | 46 | Mendekat penasaran, kepala miring | Penasaran | Lampu berkedip hangat, ayunan kentongan melambat | Orbit 0,4 dtk | Ambience, ayunan |
| 9–10 dtk | Judul "KENTONGAN BIRU — TEST HYBRID 2.5D" | Depan pos ronda | Pull-back (0; 2,7; 8,3) → (0,25; 2,95; 8,9), dutch tilt roll 0,22 rad → 0 | 53→50 | Menatap kamera, melambai, kucing meong + lompat kecil | Senyum lebar | Senja + lampu emas | Pull-back 0,35 dtk | Meong |

## Catatan produksi

- Semua visual fungsi murni waktu `t` (proxy GSAP → kamera/objek Three.js +
  pose karakter SVG), seekable & deterministik; tanpa `requestAnimationFrame`
  bebas, `Math.random()` tanpa seed, atau delta antar-frame.
- Karakter 2D SVG billboard menghadap kamera, diskala/diposisi per shot
  (kecil di wide, besar di close-up/OTS), bayangan kontak di tanah,
  ekspresi berganti seketika (senyum → kaget → penasaran).
- Audio sintetis `scripts/make_audio.py` (jangkrik, langkah, kentongan, meong),
  dipasang sebagai `<audio data-start data-duration data-track-index>`,
  dijalankan sebelum render; WAV tidak di-commit.
- Render resmi di GitHub CI (workflow `hyperframes-hybrid-test.yml`),
  MP4 + frame QC jadi artifact.
