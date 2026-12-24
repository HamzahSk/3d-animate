# Kucing Berlari — CatRun (10 detik, 30 fps, 1080×1920)

Animasi Remotion: kucing tabby oranye berlari-larian mengejar kupu-kupu di
padang rumput saat matahari terbit. Sumbernya di `src/scenes/CatRun.tsx`,
terdaftar sebagai komposisi `CatRun` di `src/Root.tsx` (300 frame @ 30 fps,
tepat 10 detik, format vertikal 1080×1920). Dibuat mengikuti skill repo
`remotion-motion-graphics` (easing non-linear, stagger, stack 5 layer:
background → aset → tipografi → color grade → grain + vignette, satu objek
tema di `src/theme.ts`) dan `sound-effects` (audio lokal saja, target
sekitar -16 LUFS / true peak -4 dBFS).

## Alur cerita

| Waktu | Adegan |
|---:|---|
| 0,0–2,3 dtk | Judul "KUCING BERLARI!" masuk dengan spring; kupu-kupu muncul (pop), kucing menerobos masuk dari kiri dengan gallop penuh mengejarnya. |
| 2,3–3,5 dtk | Lari melintasi padang: bukit, pohon, dan bunga parallax; debu emas di kaki, garis kecepatan. |
| 3,5–5,0 dtk | Lompatan parabola melewati batang kayu berlumut ("Hup!"), whoosh saat lepas landas, impact lembut saat mendarat. |
| 5,0–6,2 dtk | Kupu-kupu berbalik arah; kucing berputar (squash saat berbalik) di dekat pohon besar, whoosh + pop. |
| 6,2–8,0 dtk | Mengejar balik ke kiri, langkah kaki tetap berirama. |
| 8,0–10,0 dtk | Melambat sampai berhenti, kupu-kupu hinggap dekat hidungnya; "Meong!", dengkuran puas, kartu penutup "Sampai jumpa di padang rumput" + ding. |

Gerakan kucing: siklus gallop dengan kaki depan/belakang beda fase dan lutut
menekuk, badan stretch/squash, kepala bobbing, ekor streaming tertiup angin,
telinga rebah ke belakang saat kencang, kumis tertiup, dan kedip berkala.
Saat melambat semua amplitudo mengecil halus ke pose santai.

## Pencahayaan

Pencahayaan adalah fitur utama komposisi ini:

- **Langit fajar** bergradasi biru-violet → merah muda → oranye → emas di
  horizon, dengan bintang terakhir yang berkelip memudar dan awan fajar.
- **Matahari terbit** rendah di kanan dengan glow radial yang berdenyut
  pelan, plus **god rays** menyebar yang berputar sangat pelan.
- **Rim light** emas menyusuri punggung dan kepala kucing (dengan filter
  glow), juga di tepi daun pohon dan batang kayu.
- **Bayangan panjang** kucing menjauhi matahari, mengikuti posisi dan
  mengecil/memudar saat kucing melompat.
- **Serbuk sari / debu cahaya** melayang di sinar matahari, debu emas
  beterbangan di kaki, dan jalur cahaya matahari di rumput.
- **Color grade** hangat di atas seluruh adegan, ditutup **grain** film dan
  **vignette**.

## Audio

Semua audio lokal, tanpa unduhan saat render dan tanpa layanan hosted:
foley CC0 dari skill `sound-effects` repo ini (sudah ada di
`public/audio/sfx/`) plus vokalisasi kucing sintetis orisinal yang dibuat
lokal oleh `scripts/create-cat-audio.py` (bukan rekaman kucing asli).
Provenans lengkap ada di `SOUND.md`; `pop.ogg` adalah "POP SFX Neutral"
oleh ethernel0 (Freesound 776016, CC0 1.0 per manifest skill).

| Waktu | Cue | File | Volume |
|---:|---|---|---:|
| 0,10 dtk | Bed suasana sangat pelan | `public/audio/sfx/roomtone.ogg` | 0,05 |
| 0,60 dtk | Kupu-kupu muncul | `public/audio/sfx/pop.ogg` | 0,16 |
| 0,55–3,45 dtk | Tick langkah kaki ritmis (tiap ±0,24 dtk) | `public/audio/sfx/tick.ogg` | 0,055–0,075 |
| 3,55 dtk | Whoosh lepas landas lompatan | `public/audio/sfx/whoosh.ogg` | 0,34 |
| 4,98 dtk | Impact mendarat | `public/audio/sfx/impact.ogg` | 0,30 |
| 5,55 dtk | Whoosh berputar balik | `public/audio/sfx/whoosh.ogg` | 0,22 |
| 6,05 dtk | Pop kupu-kupu berbalik | `public/audio/sfx/pop.ogg` | 0,11 |
| 6,25–7,85 dtk | Tick langkah kaki ritmis (tiap ±0,26 dtk) | `public/audio/sfx/tick.ogg` | 0,055–0,075 |
| 8,28 dtk | Meong bahagia | `public/audio/sfx/meow.wav` | 0,55 |
| 8,72 dtk | Dengkuran puas | `public/audio/sfx/purr.wav` | 0,20 |
| 8,78 dtk | Ding kartu penutup | `public/audio/sfx/ding.ogg` | 0,12 |

Mix dinormalisasi dengan `scripts/normalize-cat-run-audio.mjs` (loudnorm
dua tahap) menuju sekitar -16 LUFS dengan true peak -4 dBFS, diukur pada
MP4 hasil encode.

## Render lewat GitHub Actions

Sesuai aturan repo, video tidak di-commit dan render dilakukan GitHub
Actions, bukan lokal. Workflow **Cat Running Render**
(`.github/workflows/cat-run-render.yml`) berjalan manual
(**Actions → Cat Running Render → Run workflow**) atau otomatis saat file
CatRun berubah di push. Workflow melakukan typecheck, render, normalisasi
audio, membuat still inspeksi (frame 30, 128, 210, 285), lalu memverifikasi
1080×1920, 30 fps, durasi 10 detik, stream audio ada, loudness -16±1 LUFS,
dan true peak ≤ -3,5 dBFS.

Hasilnya diunduh dari halaman run sebagai artifact (retensi 14 hari):

- `cat-running-video` — `cat-running.mp4`
- `cat-running-inspection-frames` — still pembuka, lompatan, lari balik,
  dan penutup untuk cek visual

Untuk pengembangan lokal (opsional): `npm run render:catrun` lalu
`npm run normalize:catrun` dari direktori `remotion/`.
