# MoviRo Promo 30 detik — versi HP/Android

Video promosi aplikasi MoviRo (HP/Android saja) gaya kinetic
typography 3D: satu dunia Three.js kontinu, kamera liar tapi
smooth tanpa cut — kucing hitam maskot grooming di meja, HP
tergeletak + notifikasi, top-down dive menembus layar, Beranda
Midnight Cinema yang scrolling (dolly maju-mundur + side sweep),
punch-in tombol pencarian, pilih film ke detail Glass Sheet,
player lalu mini player popup, orbit/barrel-roll kartu fitur
(lanjut menonton, favorit, unduhan offline, ekstensi pilihanmu,
tema gelap & terang), logo + badge Android, keluar balik ke
meja dan paw kucing mengetuk HP (loop).

- Render: workflow **MoviRo Promo 30s Three.js Render**, input fps
  `12` (test) atau `30` (final smooth). Output CI berupa video
  **silent** 1280×720 + contact sheet.
- Audio tidak dirender di CI: BGM kiriman Aza tidak dicommit ke repo
  (lisensi tidak diketahui). Mux lokal setelah artifact diunduh:
  BGM 0–30 dtk diturunkan ke ±-14 LUFS + SFX sintesis + suara
  kucing sintesis (purr grooming, meow notif/logo).
- UI mockup setia tema Midnight Cinema dan fitur asli MoviRo;
  poster artwork original abstrak, bukan poster film asli.
  Tanpa klaim pencarian global / sinkron antar-perangkat.
- `assets/moviro-icon.png` adalah ikon aplikasi MoviRo milik Aza.
