# Talking head — efek suara, CapCut, dan export MP4

Detail dari `edit-talking-head.md`. Buka saat menyusun cue SFX, menyerahkan hasil ke CapCut desktop, atau mengekspor MP4.

## Efek suara (SFX)

Efek suara membuat grafis terasa punya bobot: judul "jatuh", objek "melesat", transisi "menyala".
SFX **disintesis sendiri** dengan `scripts/sfx.py` — deterministik, tanpa berkas unduhan, tanpa
lisensi pihak lain. (Model audio generatif yang tersedia umumnya hanya untuk suara ucapan; jangan
memakai model suara ucapan sebagai pengganti SFX.)

### Bunyi mengikuti kejadian visual

| Kejadian visual | Suara | Keras (db cue) |
|---|---|---|
| Light leak / film burn | `bakar` (sapuan + kilau + dentum lembut di puncak), `arah` mengikuti arah sapuan | -14..-16 |
| Judul besar / label paling penting | `hantam` | -18..-20 |
| Judul biasa, label, butir yang muncul | `pop` | -17..-19 |
| Objek masuk/keluar, ponsel naik, kartu, pergantian panel | `whoosh-pendek`; objek besar yang berjalan jauh: `whoosh` | -20..-26 |
| Deretan item (komentar, hasil pencarian), penghitung angka | `tik` dengan `ulang`/`jarak` | -22..-27 |
| Objek digantikan, layar berkedip/rusak | `glitch` | -22..-24 |
| Penanda/sorotan pada bukti | `ding` | -24..-26 |
| Angka yang melonjak lama | `naik` (dur = lama lonjakan) | -22..-25 |
| Zoom halus | `swell`, nyaris tak terdengar | -22..-24 |
| Benda di layar yang punya bunyi sendiri (monitor detak jantung) | `bip`, `flatline` | -24..-26 |

- **Tidak semua gerak berbunyi.** Caption per kata tidak diberi suara; deretan benda yang sama boleh
  memakai satu bunyi berulang dengan `acak_nada` supaya tidak terdengar seperti mesin.
- **`t` adalah detik kejadian visualnya**: whoosh memuncak di `t`, pop/hantam/tik berbunyi tepat di `t`.
  Untuk objek yang meluncur 0,5 dtk, `t` ≈ detik mulai + 0,1–0,15 (saat geraknya paling cepat).
- **Arah dan posisi**: `arah` untuk sapuan yang bergerak (kiri→kanan = 1), `pan` untuk benda di sisi frame.
- **SFX duduk di bawah suara orang**: rata-rata ±8–12 dB lebih pelan dari ucapan di detik yang sama.
  Bunyi keras (`bakar`, `hantam`) diletakkan di jeda atau awal kalimat, bukan menimpa kata kunci.
  Ukur, jangan menebak: `python scripts/sfx.py ukur sfx.json sfx.wav sumber-potong.mp4` membandingkan
  keras SFX dan ucapan per cue; atur `master` dulu (sekali geser untuk semua), baru `db` per cue.

### Alur

```
python scripts/sfx.py pustaka aset/sfx                      # dengarkan semua suara (opsional)
python scripts/sfx.py campur sfx.json sfx.wav               # trek SFX untuk pratinjau
python scripts/sfx.py campur sfx.json audio-akhir.wav --gabung sumber-potong.mp4   # trek akhir untuk MP4
```

`sfx.json` berisi `durasi`, `master`, dan daftar cue (format lengkap di kepala skrip). Pratinjau
memutar `sfx.wav` lewat `<audio id="sfx">` yang dijaga sinkron bersama audio rekaman — starter sudah
menyiapkannya; biarkan `src`-nya kosong bila tidak memakai SFX. Setiap kali waktu grafis bergeser,
cue yang bersangkutan ikut digeser dan trek dicampur ulang (±1 detik).

## Hasil ke CapCut desktop (tiap elemen di track sendiri, memakai komponen CapCut)

Bila hasilnya disusun ke CapCut, overlay di bagian **wajah** dibuat dari komponen CapCut sendiri, bukan video render,
supaya user bisa terus mengeditnya:
- judul/label = **teks CapCut** dengan font katalog dan animasi In/Out katalog;
- objek, efek cahaya (pendar, kerucut, kolam cahaya), coretan, bingkai viewfinder, light leak = **gambar PNG**
  (latar transparan) yang digerakkan dengan **keyframe CapCut** (posisi, skala, opacity) atau animasi katalog;
- zoom halus = keyframe pada klip rekaman; elemen yang menempel di dinding diberi zoom yang sama;
- caption = teks CapCut; SFX = satu klip audio per bunyi.
Video render hanya untuk **b-roll penuh layar** (denah, grafik). Halaman HTML tetap berguna sebagai pratinjau dan
untuk memotret PNG (bingkai, panel) dengan latar transparan. Prinsipnya: setiap komponen yang bisa dipisah dipasang
sebagai komponen CapCut di track sendiri. Tabel pemetaan, ukuran PNG/teks (terbukti), dan urutan lapisan ada di
`bang-capcut` SKILL.md bagian "Komponen bawaan CapCut" dan "Satuan dan koordinat". Alatnya `capcut_add_overlays.py`:
spec JSON berisi elemen PNG dan teks dengan keyframe, ikut zoom, Screen, dan di belakang orang. Pratinjaunya
`capcut_preview.py`.

Susun dengan skill **bang-capcut** (skill terpisah, bila terpasang). Jebakan yang umum (rincian di `bang-capcut/references/format-draft.md`
§6, §7, §10):
- keyframe CapCut memakai **waktu sumber**: salinan klip untuk "potongan orang" (remove background CapCut,
  `matting.flag 3`) yang mulai dari tengah file harus diberi `source.start + waktu lokal`, kalau tidak ia diam
  sementara klip di bawahnya di-zoom dan wajahnya menumpuk;
- awal klip dibulatkan CapCut ke kisi frame project: tempatkan lapisan pada kelipatan `1/fps`.

## Export: gambar dari browser, audio dari sumber

**Hanya bila user meminta MP4.** Sebelum itu, hasil yang diserahkan adalah pratinjau HTML.

```
node scripts/export-frames.mjs                       # frame demi frame, klip video ikut ditunggu
ffmpeg -framerate 30 -i frames/f%05d.png -i sumber-potong.mp4 \
       -map 0:v -map 1:a -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -shortest hasil.mp4
# dengan efek suara: ganti sumber-potong.mp4 dengan audio-akhir.wav (hasil sfx.py campur --gabung)
```

- **Video harus benar-benar bisa di-seek.** Jalankan snapshot/export lewat `file://`, atau lewat
  `scripts/serve.py` (mendukung HTTP Range). Server statis biasa tanpa Range — termasuk
  `python -m http.server` — membuat seek kembali ke 0: gambar video diam sementara grafis bergerak.
  Pratinjau di browser bisa menyembunyikan masalah ini karena videonya sudah ter-buffer saat diputar.
- **fps frame harus sama dengan fps sumber.** Kalau beda, gambar dan suara melenceng makin jauh
  ke belakang.
- Jalankan `export-frames.mjs` dari folder yang punya puppeteer terpasang (`npm i puppeteer`),
  bukan dari folder skill.
- Ukuran frame mengikuti `OPENER.W/H` halaman, jadi proyek 9:16 keluar 9:16. `SCALE=0.5` berguna
  untuk pratinjau cepat; final pakai `SCALE=1`.
- Audio diambil dari berkas sumber hasil potong (atau `audio-akhir.wav` bila memakai SFX), bukan
  dari browser.
- Tanpa ffmpeg: rekam layar (bisa drop frame) — lihat bagian ffmpeg di SKILL.md.
