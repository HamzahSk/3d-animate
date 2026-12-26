# Storyboard — Test Hybrid 2.5D "Kentongan Biru" (10 detik)

Format: 720×1280 (9:16), 30 fps, 10 detik.
Konsep: karakter flat 2D (SVG rigged) di atas background 3D low-poly (Three.js),
dirender dengan HyperFrames. Referensi look: anak hoodie teal + ransel oranye +
kucing tabby oranye, pos ronda senja/malam, lampu hangat, kentongan tergantung,
langit biru berbintang + bulan sabit, jalan tanah kampung.

**Syarat utama: angle kamera berubah-ubah ala anime, tidak diam.**
Tiap beat adalah shot dengan angle berbeda dan hard cut antar-shot.

| Shot | Waktu | Angle / kamera | Aksi | Audio / teks |
|------|-------|----------------|------|--------------|
| 1 | 0–2 dtk | **Wide establishing, high angle**, dolly-in pelan ke pos ronda | Pos ronda senja, lampu hangat menyala, kentongan berayun pelan, bintang + bulan sabit | Ambience malam (jangkrik sintetis) |
| 2 | 2–5 dtk | **Low angle dari tanah**, tracking mengikuti kaki, foreground rumput/batu lewat (parallax kencang) | Anak + kucing jalan masuk dari kiri, kaki gerak, bobbing | Langkah pelan |
| 3 | 5–7 dtk | **Close-up wajah anak** (karakter besar), background 3D zoom ke kentongan, speed lines + tanda seru anime | Kentongan bunyi sendiri, anak berhenti kaget, kucing menoleh | "TOK! TOK!" kentongan |
| 4 | 7–9 dtk | **Over-the-shoulder** anak menatap kentongan, push-in pelan | Anak mendekat penasaran, kentongan masih berayun, lampu berkedip hangat | Ambience, ayunan melambat |
| 5 | 9–10 dtk | **Dutch tilt** dramatis lalu lurus (roll kamera kembali 0) | Anak + kucing menatap kamera, kucing meong | Judul: "KENTONGAN BIRU — test hybrid" |

Catatan produksi:
- Background 3D digambar Three.js di canvas; frame adalah fungsi murni dari waktu
  (proxy GSAP `t` → posisi kamera/objek), jadi seekable & deterministik.
- Karakter 2D SVG diskala/diposisi ulang tiap shot (close-up = karakter besar,
  OTS = bahu/kepala besar di foreground kiri bawah).
- Audio dibuat sintetis oleh `scripts/make_audio.py` (kentongan + ambience),
  dijalankan sebelum render (lokal & CI), file WAV tidak di-commit.
