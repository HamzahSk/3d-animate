# Notes (Blender + Rust)

- Blender CLI headless: `blender -b -P script.py -- --arg value`
- Gunakan `--` untuk memisahkan argumen Blender dan argumen script Python.
- Di CI Ubuntu, install blender via apt (`sudo apt-get install -y blender ffmpeg`).
- Jika butuh render engine tertentu, Eevee biasanya lebih cepat untuk animasi sederhana.
- Simpan artifact ke `out/` agar workflow mudah mengunggah hasil.
