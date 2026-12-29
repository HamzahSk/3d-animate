# MoviRo Promo 30 detik — versi HP/Android, portrait TikTok (v6)

Video promosi aplikasi MoviRo (HP/Android saja) gaya kinetic
typography 3D, format portrait 1080×1920 (9:16) dengan zona
aman TikTok (atas ±150px, bawah ±400px, kanan ±140px kosong
dari teks/tombol penting). Komposisi disusun ulang untuk
potret, bukan crop landscape.

Aturan layer ketat: scene yang belum muncul `visible=false`,
scene berikutnya baru aktif saat transisi mulai, scene lama
mati begitu transisi selesai, maksimal 2 scene aktif. Tanpa
bingkai tumpukan 3D atau poster melayang pembocor scene
berikutnya. Penutup langsung zoom-out ke meja.

Alur (grid 122 BPM): meja + kucing grooming + HP tergeletak
(fade + rack focus, notif) → crane top-down dive ke HP,
teks "Mau nonton apa hari ini?" → portal zoom ke Beranda
layout aplikasi asli tema terang mint → scroll inersia → punch-in ikon pencarian
yang morph jadi kolom pencarian → hasil poster stagger →
poster terpilih morph jadi backdrop detail Glass Sheet →
tombol Putar melebar jadi player → mini player mengecil di
atas Beranda → 5 kartu fitur flip 3D (lanjut menonton,
favorit, unduhan offline, ekstensi pilihanmu, tema gelap &
terang) → kartu menyatu jadi logo + badge Android + CTA →
zoom-out ke meja, paw kucing mengetuk HP (loop).

Gerak rasa After Effects: easing utama
cubic-bezier(0.85,0,0.15,1), masuk elemen
cubic-bezier(0.16,1,0.3,1), transisi 0,4–0,6 dtk, morph
objek penghubung tanpa geser samping, stagger ~0,08 dtk,
overshoot ≤4%, maksimal satu gerak kamera besar per scene.
Motion blur shutter 180° diaproksimasi subframe accumulation
2 sampel berjarak 1/60 dtk selama jendela transisi.

- Render: workflow **MoviRo Promo 30s Three.js Render**, input fps
  `12` (test) atau `30` (final smooth, tetap 1080×1920). Output CI
  berupa video **silent** 1080×1920 + contact sheet portrait.
- Audio tidak dirender di CI: BGM kiriman Aza tidak dicommit ke repo
  (lisensi tidak diketahui). Mux lokal setelah artifact diunduh:
  BGM 0–30 dtk ±-14 LUFS, true peak maks -1 dBTP, ducking 3–4 dB
  saat ding/meow/impact, fade-out 29,0–30,0, + SFX palet baru v6 +
  suara kucing asli CC0 sesuai cue storyboard v5.
- UI memakai layout aplikasi asli dari screenshot Aza (tema terang
  mint: header pill + chip sumber, hero PILIHAN UTAMA, chip kategori,
  bento Lanjut menonton/Trending, section poster, bottom nav pill;
  detail player hitam + sheet terang + grid episode; player fullscreen
  landscape; mini player popup kanan-bawah). Layout saja: poster,
  judul, dan nama sumber generik original, bukan dari screenshot.
  SFX v6 palet baru + suara kucing asli CC0 dimux lokal.
  Tanpa klaim pencarian global / sinkron antar-perangkat.
- `assets/moviro-icon.png` adalah ikon aplikasi MoviRo milik Aza.
