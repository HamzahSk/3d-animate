# MoviRo Promo 30 detik — versi HP/Android

Video promosi aplikasi MoviRo (HP/Android saja) gaya kinetic
typography 3D dengan struktur LAYER BERLAPIS di sumbu Z
(diorama kertas bertumpuk, bukan scene dijejer menyamping):
kucing hitam maskot grooming di meja, HP tergeletak +
notifikasi, kamera zoom dari atas lalu masuk menembus layar
HP ke Beranda Midnight Cinema yang scrolling (sudah berada di
balik HP), panel Beranda BERBALIK seperti pintu mengungkap
pencarian, poster terpilih TERBELAH dan kamera masuk
menembusnya ke detail Glass Sheet, sheet TERANGKAT mengungkap
player, mini player popup mengungkap tumpukan kartu fitur
(lanjut menonton, favorit, unduhan offline, ekstensi
pilihanmu, tema gelap & terang) yang DIBALIK satu-satu,
logo + badge Android di layer paling belakang, lalu kamera
mundur lewat sisi tumpukan kembali ke meja dan paw kucing
mengetuk HP (loop). Satu dunia Three.js kontinu, nol cut.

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
