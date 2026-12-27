# Talking head — zoom halus, getar, dan light leak

Detail dari `edit-talking-head.md`. Buka saat menulis zoom di awal kalimat, memeriksa getar, atau membuat transisi light leak.

## Zoom halus di awal kalimat

Penekanan pada rekaman dibuat dengan **mendekatkan ukuran shot** — bukan potongan seketika. Potongan
seketika (cut zoom) terasa seperti glitch bagi banyak penonton; perpindahan pendek dengan ease
in-out terasa seperti operator kamera yang sengaja mendekat, lalu diam.

**Yang dipilih adalah KALIMAT, bukan kata.** Zoom dimulai di **jeda sebelum kalimat** yang mengandung
penekanan dan selesai di kata-kata pertamanya; shot dekat itu **ditahan sepanjang kalimat** sampai
batas kalimat berikutnya. Mendekat tepat di kata penekanan di tengah kalimat membuat shot dekatnya
hanya hidup dua-tiga kata dan membelah kalimat menjadi dua ukuran shot. Kata penekanannya sendiri
ditonjolkan lewat caption.

Aturannya:

- **Gerak:** 0,4–0,6 detik, ease in-out (mis. `power2.inOut`) — mulai pelan, cepat di tengah, pelan
  lagi di akhir, lalu **diam**. Tanpa overshoot, tanpa goyang sesudahnya.
- **Masuk:** mulai di jeda sebelum kata pertama; gerak boleh selesai di kata pertama atau kedua.
  **Keluar:** kembali lebar dengan gerak yang sama di jeda sebelum kalimat berikutnya.
- Kembali dari b-roll ke wajah pada kalimat yang ditekankan: potongan b-roll-nya seketika, lalu zoom
  halus dimulai di frame wajah pertama.
- Besarannya **1,08–1,18**; kalimat pendek yang jadi pukulan boleh paling dekat. Di bawah 1,05 tidak
  terbaca sebagai penekanan.
- Kalau kalimat berikutnya juga ditekankan, jangan kembali ke lebar dulu: pindah ke ukuran dekat yang
  berbeda (mis. 1,10 → 1,16) dengan gerak yang sama di batas kalimatnya.
- Kalimat yang sangat panjang (lebih dari ±4 detik) boleh dibagi di **jeda napas atau koma** di
  dalamnya — tetap di jeda, tidak pernah di tengah frasa.
- Titik putar transformasi ditaruh di wajah (sekitar 50 % lebar, 28–35 % tinggi), bukan di tengah
  frame — kalau tidak, kepalanya keluar frame.
- **Jangan tiap kalimat.** Sisakan kalimat-kalimat biasa di shot lebar sebagai pembanding.
- Pilih kalimatnya dari makna: kalimat yang membalik gagasan (yang dibuka dengan "tapi"), kalimat
  berisi angka kunci, kalimat kesimpulan, atau perintah pendek.
- **Cut zoom** (perpindahan seketika) hanya bila user memintanya.

Cara menulisnya supaya scrub dan export selalu tepat: `fromTo` dengan nilai awal dan akhir eksplisit
(bukan `to` yang bergantung pada nilai terpasang), dan `force3D: false` supaya tidak ada pergantian
lapisan 3D → 2D di akhir gerak yang bisa terlihat sebagai loncatan kecil.

### Yang benar-benar membuat rekaman terasa bergetar

Diuji per frame: zoom pendek dengan ease pada lapisan video **mulus** — skala naik tanpa loncatan dan
video maju tepat satu frame per frame. Getar datang dari hal lain:

- **napas/goyang kamera** (sinus x/y) yang dipasang di atas lapisan video;
- **zoom merayap** berdetik-detik (Ken Burns di wajah) — hindari; gerak harus pendek lalu diam;
- **video tidak benar-benar di-seek** saat snapshot/export (lihat `talking-head-sfx-capcut-export.md`), sehingga gambar diam
  sementara grafis bergerak.

Cara memeriksanya bila ragu: potret setiap frame di rentang zoom, catat skala rig dan
`currentTime` video per frame. Skala harus naik mulus dan waktu video maju tepat 1/fps.

### Light leak pada pergantian bagian

Larangan blur tidak menghapus light leak: light leak adalah **lapisan cahaya di depan lensa**, bukan
pengaburan gambar (resepnya `techniques.md` §5). Sebagai transisi, ia berupa **kilasan singkat dari beberapa bidang cahaya yang
masuk bergantian** — bukan satu lingkaran kabur, bukan beberapa bidang yang muncul serentak, dan bukan
banyak bidang yang berlama-lama menutupi video:

- **Sedikit tapi besar: 3–4 bidang**, tiap bidang kira-kira **selebar frame atau lebih** sehingga satu
  bidang saja sudah memenuhi sebagian besar layar (bidang kecil terbaca sebagai titik lampu, bukan
  light leak). Warnanya berbeda (inti putih-kuning, oranye, merah); salah satunya **coretan
  memanjang** yang miring dan lebar.
- **Cepat dan bergiliran**: seluruh transisi **±0,6–0,8 detik** di sekitar potongan; tiap bidang
  hanya **±0,3 detik** (naik cepat, lewat, surut) dan masuk sesudah yang sebelumnya — sebagian
  sebelum potongan, sebagian sesudahnya.
- **Zona sendiri** untuk tiap bidang (atas, bawah, kiri, kanan) supaya tidak menumpuk menjadi kabut.
- **Kilasan singkat yang menutup frame** tepat di potongan (±0,2 detik). **Potongan ke adegan
  berikutnya terjadi di puncak itu**, sehingga cahaya yang membawa perpindahan.
- Di luar jendela itu frame harus bersih: cahaya yang lebih lama atau lebih banyak justru menutupi
  isi video.
- Lapisan paling atas, `mix-blend-mode: screen`; `bocor()` di starter sudah menyusunnya secara
  deterministik (acak ber-seed).

Periksa dengan memotret tiap frame di sepanjang transisi: bidang cahaya harus terlihat berganti, dan
frame sebelum serta sesudah jendela transisi bersih. Dipakai untuk menandai **pergantian bagian**:

- masuk ke b-roll yang membuka bab baru, atau keluar darinya kembali ke wajah;
- masuk ke kalimat kesimpulan atau ajakan penutup;
- 1–3 per menit, arah sapuannya bergantian antar-transisi.

Tidak pada zoom halus, tidak pada tiap potongan b-roll, tidak pada pergantian caption.

### Zoom dan potongan harus bersih

Zoom dan potongan b-roll tidak diberi efek apa pun. Yang sering merusaknya bukan kode zoom-nya,
melainkan elemen lain yang beranimasi di waktu yang sama:

- **Tanpa blur, flash, atau whip** di zoom maupun di potongan.
- **Caption tidak memakai motion blur.** Teknik blur berarah di `techniques.md` §2 untuk tipografi
  kinetik yang menjadi subjek video, bukan untuk caption di atas rekaman: kata baru yang masuk dengan
  blur tepat saat zoom atau potongan membuat keduanya terlihat seperti glitch.
- Kata caption yang muncul bersamaan dengan zoom masuk **hanya dengan opacity dan geser kecil**.
- Periksa dengan memotret frame di awal, tengah, dan akhir tiap zoom: semuanya harus tajam.
