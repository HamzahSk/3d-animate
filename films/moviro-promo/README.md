# MoviRo Promo 30 detik

Video promosi aplikasi MoviRo gaya kinetic typography 3D: satu dunia
Three.js kontinu, kamera glide/whip antar 10 adegan tanpa cut
(meja+HP → Beranda → ekstensi → pencarian → detail Glass Sheet →
player → lanjut menonton → Android/Windows → tema → logo/CTA → loop
ke meja). Pola render sama dengan `films/editing-ae-test10` (PR #9):
`renderAt(t)` deterministik, rail CatmullRomCurve3, capture frame
Playwright seek di CI.

- Render: workflow **MoviRo Promo 30s Three.js Render**, input fps
  `12` (test) atau `30` (final smooth). Output CI berupa video
  **silent** 1280×720 + contact sheet.
- Audio tidak dirender di CI: BGM kiriman Aza tidak dicommit ke repo
  (lisensi tidak diketahui). Mux lokal setelah artifact diunduh:
  BGM 0–30 dtk diturunkan ke ±-14 LUFS + SFX sintesis + suara kucing
  sintesis, batas adegan mengikuti grid beat 122 BPM.
- UI mockup setia tema Midnight Cinema dan fitur asli MoviRo;
  poster artwork original abstrak, bukan poster film asli.
- `assets/moviro-icon.png` adalah ikon aplikasi MoviRo milik Aza.
