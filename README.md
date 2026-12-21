# 3d-animate

Repo untuk eksperimen animasi sederhana (3D/2D) dan workflow GitHub Actions yang menjalankan **OpenCode**.

## Isi repo

- `3d-animate.mp4` - animasi 3D cube sederhana (3 detik, 720x720, 30fps)
- `render_animation.py` - script Python fallback untuk render animasi cube (matplotlib + ffmpeg)
- `walking-person.mp4` - animasi orang berjalan (3 detik, 960x540, 30fps)
- `render_walk.py` - script Python untuk render animasi orang berjalan
- `transistor-preview.mp4` - preview 30 detik "Rahasia di Balik Chip — Apa Itu Transistor?" (silent, 960x540, 24fps)
- `cat-catching-gecko.mp4` - video uji Remotion kucing menangkap cicak (6 detik, 720x1280, 30fps)
- `render_transistor_preview.py` - script Python/Pillow untuk render preview transistor (Tansi, Base/Collector/Emitter, saklar ON/OFF, amplifier)
- `scripts/render_blender.py` - script Blender (headless) untuk render animasi cube 3D
- `rust/animgen/` - helper CLI Rust sederhana (metadata/config animasi)
- `.opencode/skills/blender-rust/` - skill OpenCode untuk workflow Blender + Rust
- `.opencode/skills/remotion-motion-graphics/` - skill Remotion motion graphics (MIT), disalin dari [haidrrrry/claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill) agar tersedia di repo
- `.opencode/skills/text-to-speech/` dan `.opencode/skills/sound-effects/` - dua skill audio resmi [ElevenLabs Skills](https://github.com/elevenlabs/skills) (MIT; 642 stars saat dipasang), beserta panduan dan atribusinya
- `remotion/` - project Remotion untuk animasi uji kucing menangkap cicak (720×1280, 6 detik, 30 fps)
- `.github/workflows/remotion-render.yml` - GitHub Actions untuk type-check, render video, dan upload artifact
- `.github/workflows/opencode-animation.yml` - GitHub Actions workflow untuk menjalankan OpenCode

## Render lokal (fallback Python)

```bash
python3 render_animation.py
ffmpeg -y -framerate 30 -i frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 3d-animate.mp4
```

```bash
python3 render_walk.py
ffmpeg -y -framerate 30 -i frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 22 walking-person.mp4
```

Preview transistor 30 detik:

```bash
python3 render_transistor_preview.py
ffmpeg -y -framerate 24 -i frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 22 transistor-preview.mp4
```

## Render dengan Blender (headless)

```bash
blender -b -P scripts/render_blender.py -- --out out/blender-cube.mp4 --duration 3 --fps 30
```

## Rust helper

```bash
bash .opencode/skills/blender-rust/scripts/setup_rust_helper.sh
cargo build --manifest-path rust/animgen/Cargo.toml
./rust/animgen/target/debug/animgen --fps 30 --duration 3 --name cube
```

## GitHub Actions (OpenCode)

Workflow: `.github/workflows/opencode-animation.yml`

Cara pakai:
1. Tambahkan secret API key provider di repo GitHub (`Settings > Secrets and variables > Actions`), contoh:
   - `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` / `OPENROUTER_API_KEY` / `OPENCODE_API_KEY`
2. Buka tab **Actions** -> pilih **OpenCode Animation CI** -> **Run workflow**
3. Isi `prompt` (contoh: `Buat animasi 3 detik orang berjalan dan simpan ke out/walk.mp4`)
4. (Opsional) centang `commit_result` untuk auto-commit hasil render ke repo

Workflow akan:
- install Blender + ffmpeg + Rust toolchain + OpenCode CLI
- menjalankan `opencode run --standalone ...`
- upload artifact (`*.mp4`, `out/**/*.mp4`, dll)

## Skill OpenCode

Skill `blender-rust` ada di `.opencode/skills/blender-rust/SKILL.md` dan otomatis bisa ditemukan oleh OpenCode saat task berkaitan dengan Blender/Rust/animasi. Skill `remotion-motion-graphics` beserta referensi, theme, dan lisensi MIT upstream tersedia di `.opencode/skills/remotion-motion-graphics/`. Untuk audio, skill `text-to-speech` dan `sound-effects` dari repo MIT [ElevenLabs Skills](https://github.com/elevenlabs/skills) tersedia di `.opencode/skills/`; skill-nya gratis/open source, sedangkan generasi audio menggunakan layanan ElevenLabs yang memerlukan akun/API key dan dapat memiliki batas atau biaya tersendiri. Jangan simpan API key di repo atau workflow.

## Animasi uji Remotion: kucing menangkap cicak

Project sumber ada di `remotion/`. Untuk render lokal (Node.js 22+, npm, dan browser Chromium yang didukung Remotion):

```bash
cd remotion
npm ci
npm run typecheck
npm run render
```

Video dan frame inspeksi tersimpan di `remotion/out/` (di-ignore Git). GitHub Actions workflow `.github/workflows/remotion-render.yml` berjalan saat file Remotion berubah atau dapat dipicu manual dari tab **Actions → Remotion Video Render → Run workflow**. MP4 diunggah sebagai artifact khusus `cat-catching-gecko-video`; tiga still pembuka, momen tangkap, dan ending diunggah terpisah sebagai `cat-catching-gecko-inspection-frames`. Render test ini tidak memerlukan API key.
