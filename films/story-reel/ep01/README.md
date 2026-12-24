# Story Reel EP01 — "Kentongan Biru" (test)

Episode test animasi cerita kampung memakai skill
`.opencode/skills/story-reel-animation`: narator orang pertama, konflik kecil
pos ronda, twist berlapis, penutup hangat. Karakter dan cerita original.
Naskah, character bible, dan storyboard ada di [`script.md`](script.md).

Renderer-nya Python mandiri (Pillow + ffmpeg, tanpa Blender): karakter
toy/block 2.5D, latar kampung sore keemasan vs interior satu lampu, subtitle
kapital frasa demi frasa, hard cut antar-scene, VO Bahasa Indonesia via
edge-tts (fallback gTTS bila IP diblokir) (`id-ID-ArdiNeural`), SFX pop CC0 dari skill `sound-effects` bila
file-nya ada, mix akhir dinormalisasi **-16 LUFS terukur ebur128**.
Output test 720×1280, 24 fps, ±55–65 detik mengikuti durasi VO.
MP4 hasil render **tidak di-commit** (aturan repo) — jadi artifact/unduhan.

## Render di Google Colab (GPU)

1. Buka [`ep01_colab.ipynb`](ep01_colab.ipynb) di Google Colab
   (File → Open notebook → GitHub → `HamzahSk/3d-animate`, branch
   `feat/story-reel-ep01`, path `films/story-reel/ep01/ep01_colab.ipynb`),
   atau upload file notebook-nya langsung.
2. **Runtime → Change runtime type → GPU (T4)**.
3. **Runtime → Run all.** Notebook akan: cek GPU, clone branch ini,
   install `edge-tts (fallback gTTS bila IP diblokir)` + `pillow`, render (encoder `h264_nvenc` bila GPU
   tersedia, selain itu `libx264`), verifikasi dimensi/fps/durasi/loudness,
   menampilkan frame preview tiap scene, lalu mengunduh MP4-nya.
4. Opsional: upload ke GitHub Release sebagai artifact — isi secret Colab
   `GH_TOKEN` (izin `contents: write`), cell terakhir yang mengurusnya.
   Jangan hardcode token di notebook.

Catatan: menggambar frame-nya CPU-bound (Pillow); GPU mempercepat encode
video. Tanpa GPU pun render tetap selesai dalam beberapa menit.

## Render lokal

```sh
pip install edge-tts (fallback gTTS bila IP diblokir) pillow   # ffmpeg harus sudah terpasang
cd films/story-reel/ep01
python3 render_ep01.py --out /tmp/ep01-kentongan-biru.mp4 --frames-dir /tmp/ep01-frames
```

- `--encoder h264_nvenc` bila ada GPU NVIDIA.
- `--placeholder-vo` hanya untuk test pipeline offline (nada placeholder,
  bukan suara final) bila edge-tts (fallback gTTS bila IP diblokir) tidak bisa diakses.
- Di balik proxy lokal, script otomatis memakai CA sistem untuk edge-tts (fallback gTTS bila IP diblokir)
  bila `https_proxy` terdeteksi.
