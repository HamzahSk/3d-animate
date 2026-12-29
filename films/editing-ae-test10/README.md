# Editing AE — test 10 detik (Three.js, kamera kontinu)

Bikin ulang test meja→polaroid setelah versi placeholder dinilai kaku:
satu dunia 3D kontinu, kamera di rail CatmullRomCurve3 (posisi +
target terpisah, arc-length), tanpa hard cut/fade/section swap.
Transisi terjadi karena kamera bergerak dan menembus tombol Follow
yang membelah membuka ke dinding polaroid PA-PA-RA-ZZI.

- `index.html` — scene Three.js, `renderAt(t)` fungsi murni dari t
  (deterministik, `window.__dolly.seek(t)`), placeholder Rocky.
- `audio.mjs` — track original tersintesis: pop beat 115 BPM
  (C-G-Am-F) + SFX whoosh/pop/notif/shutter sinkron visual.
  Bukan audio lagu referensi.
- `render.mjs` — capture frame headless Chromium (Playwright)
  1280×720, 30 fps, 10 detik, mux ffmpeg (target ≤5 MB).
- Render resmi di GitHub Actions:
  `.github/workflows/editing-ae-test10-render.yml` (cache npm +
  browser Playwright), artifact `editing-ae-test10`.

Prinsip kamera/easing dari skill dolly3d (continuous world,
CatmullRom rail, deterministic renderAt) dan GSAP (power3.inOut,
back.out untuk pop), ditulis sebagai fungsi murni agar seek stabil.
