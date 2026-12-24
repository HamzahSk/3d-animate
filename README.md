# 3d-animate

Repo untuk eksperimen animasi sederhana (3D/2D) dan workflow GitHub Actions yang menjalankan **OpenCode**.

## Aturan repo: video lewat GitHub Actions + artifact

**Tidak ada file `.mp4` yang di-commit.** Semua video (dan hasil render lain yang besar) dibuat oleh
workflow GitHub Actions dan diserahkan sebagai **artifact** run. Repo hanya menyimpan *sumber*:
kode, timeline, subtitle, dan skrip build. Lihat `agent-arena.md` untuk instruksi lengkapnya.

## Isi repo

- `render_animation.py` - script Python fallback untuk render animasi cube (matplotlib + ffmpeg)
- `render_walk.py` - script Python untuk render animasi orang berjalan
- `render_transistor_preview.py` - script Python/Pillow untuk render preview transistor (Tansi, Base/Collector/Emitter, saklar ON/OFF, amplifier)
- `scripts/render_blender.py` - script Blender (headless) untuk render animasi cube 3D
- `scripts/lemo-env.sh`, `scripts/setup-lemo-opuscar.sh`, `scripts/ffprobe.py` - environment + instalasi ulang pipeline Lemo-Opuscar, dan shim ffprobe
- `rust/animgen/` - helper CLI Rust sederhana (metadata/config animasi)
- `.opencode/skills/blender-rust/` - skill OpenCode untuk workflow Blender + Rust
- `.opencode/skills/remotion-motion-graphics/` - skill Remotion motion graphics (MIT), disalin dari [haidrrrry/claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill) agar tersedia di repo
- `.opencode/skills/sound-effects/` - skill audio dari [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) (MIT; 1.890 stars saat dipasang), beserta library efek CC0 lokal
- `.opencode/skills/lemo-opuscar/` - skill **Lemo-Opuscar** (99 gaya film yang dibuat murni dengan kode), diinstal dari [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)
- `plugins/lemo-opuscar/` + `.claude-plugin/marketplace.json` - plugin Claude Code yang setara (marketplace `lemolab`)
- `remotion/` - project Remotion: animasi kucing menangkap cicak (720×1280, 10 detik, 30 fps), animasi kucing berlari mengejar kupu-kupu (1080×1920, 10 detik, 30 fps), dan film sains black hole (1080×1920, 90 detik)
- `films/kucing-senja/` - sumber film uji **Kucing Senja** (gaya *Silhouette Rhythm*, 24 detik, 1920×1080, 30 fps)
- `lemo-opuscar/` - library gaya yang diunduh oleh skill (di-ignore Git; lihat `scripts/setup-lemo-opuscar.sh`)
- `vendor/` - ffmpeg 9 statis, shim `ffprobe`, dan library NSS untuk headless Chromium (di-ignore Git)

## Workflow yang tersedia

| Workflow | Dipicu | Hasil (artifact) |
|---|---|---|
| `OpenCode Animation CI` (`.github/workflows/opencode-animation.yml`) | manual (`prompt`, `model`, `commit_result`) | `opencode-animation-output` |
| `Remotion Video Render` (`.github/workflows/remotion-render.yml`) | push `remotion/**` / manual | `cat-catching-gecko-video`, `cat-catching-gecko-inspection-frames` |
| `Cat Running Render` (`.github/workflows/cat-run-render.yml`) | push file CatRun / manual | `cat-running-video`, `cat-running-inspection-frames` |
| `Black Hole Science Short` (`.github/workflows/black-hole-render.yml`) | push `remotion/**` / manual | video + frame inspeksi |
| `Lemo Opuscar Render` (`.github/workflows/lemo-opuscar-render.yml`) | push `films/**` / manual (`film`, `fps`, `size`) | `lemo-opuscar-film`, `lemo-opuscar-frames` |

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

Skill `blender-rust` ada di `.opencode/skills/blender-rust/SKILL.md` dan otomatis bisa ditemukan oleh OpenCode saat task berkaitan dengan Blender/Rust/animasi. Skill `remotion-motion-graphics` beserta referensi, theme, dan lisensi MIT upstream tersedia di `.opencode/skills/remotion-motion-graphics/`. Untuk SFX, skill [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) ada di `.opencode/skills/sound-effects/`. Ia memakai audio lokal yang lisensinya tercatat; render uji ini menggunakan file CC0 yang disalin ke `remotion/public/audio/sfx/` dan tidak memakai ElevenLabs atau mengunduh SFX saat render.

## Animasi Remotion: kucing menangkap cicak

Project sumber ada di `remotion/`. Untuk render lokal (Node.js 22+, npm, Chromium yang didukung Remotion, dan ffmpeg):

```bash
cd remotion
npm ci
npm run typecheck
npm run render
npm run normalize
```

Render 10 detik pada 30 fps dengan desain karakter lebih rinci, aksi menerkam yang diberi easing, pencahayaan golden-hour, bayangan, dan debu bercahaya. Audio mencampur foley CC0 lokal dengan meong/purr prosedural yang dibuat tanpa layanan hosted; `npm run normalize` menargetkan sekitar -16 LUFS dan true peak -4 dBFS. Video dan frame inspeksi tersimpan di `remotion/out/` (di-ignore Git). Jalankan `python3 scripts/create-cat-audio.py` dari direktori `remotion/` untuk membuat ulang vokalisasi lokal. GitHub Actions workflow `.github/workflows/remotion-render.yml` berjalan saat file Remotion berubah atau dapat dipicu manual dari tab **Actions → Remotion Video Render → Run workflow**. MP4 diunggah sebagai artifact khusus `cat-catching-gecko-video`; tiga still pembuka, momen tangkap, dan ending diunggah terpisah sebagai `cat-catching-gecko-inspection-frames`. Render test ini tidak memerlukan API key.

## Animasi Remotion: kucing berlari

Komposisi `CatRun` (`remotion/src/scenes/CatRun.tsx`) adalah animasi vertikal 10 detik (1080×1920, 30 fps): kucing tabby oranye berlari-larian mengejar kupu-kupu di padang rumput saat matahari terbit — gallop dengan kaki beda fase, badan stretch/squash, ekor streaming, lompatan melewati batang kayu, putar balik mengejar kupu-kupu, lalu melambat, mengeong, dan mendengkur. Pencahayaan jadi fitur utama: langit fajar, glow matahari + god rays, rim light di bulu kucing, bayangan panjang yang mengikuti lompatan, serbuk sari melayang, color grade hangat, grain, dan vignette. Audio lokal saja (foley CC0 + meong/purr sintetis lokal, tick langkah kaki ritmis, whoosh, impact, pop, ding) dinormalisasi menuju sekitar -16 LUFS / true peak -4 dBFS; detail cue dan provenans ada di `remotion/CAT-RUN.md`.

Render lewat GitHub Actions workflow `.github/workflows/cat-run-render.yml` (**Actions → Cat Running Render → Run workflow**, atau otomatis saat file CatRun berubah): typecheck, render, normalisasi, still inspeksi, dan verifikasi 1080×1920, 30 fps, 10 detik, audio, serta loudness. MP4 diunggah sebagai artifact `cat-running-video` dan still sebagai `cat-running-inspection-frames` (retensi 14 hari). Untuk lokal: `npm run render:catrun` lalu `npm run normalize:catrun` dari direktori `remotion/`.

## Film sains Remotion: black hole

Komposisi `BlackHoleVideo` adalah film vertikal 90 detik tentang jatuh ke black hole. Formatnya 1080×1920, 30 fps, 2.700 frame; visual dibangun dalam React/SVG dengan cakram akresi bercahaya, pelensaan gravitasi, diagram gaya pasang surut, event horizon, dan subtitle Bahasa Indonesia yang tertanam.

```bash
cd remotion
npm ci
npm run typecheck
python3 scripts/create-space-score.py  # opsional: buat ulang musik ambient 90 detik
npm run render:blackhole
npm run normalize:blackhole
```

MP4 hasil render tersimpan di `remotion/out/black-hole-what-happens.mp4`; subtitle sidecar tersedia di `remotion/public/subtitles/black-hole-id.srt`. Musik ambient dibuat lokal; efek CC0 memiliki provenance di `remotion/BLACK-HOLE.md`. Workflow `.github/workflows/black-hole-render.yml` menguji durasi, portrait, frame rate, audio dan loudness, lalu mengunggah video terpisah dari inspection frames.

## Lemo-Opuscar: film yang digambar dengan kode

[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) adalah library 99 "gaya film" untuk agent: setiap gaya adalah prompt gaya + toolchain bersama, dan agent-lah yang menyutradarai, menggambar, membuat skor, dan mencampur filmnya — semuanya lewat kode, tanpa model video, tanpa stok foto.

Skill dan plugin-nya sudah terpasang di repo:

- `.opencode/skills/lemo-opuscar/` — skill OpenCode (`SKILL.md` + `scripts/setup.sh`).
- `plugins/lemo-opuscar/` + `.claude-plugin/marketplace.json` — plugin Claude Code (marketplace `lemolab`), bisa diinstal dengan `claude plugin marketplace add lemomo-ai/lemo-opuscar`.

Library gaya itu sendiri tidak di-commit; skill mengunduhnya saat pertama dipakai. Di sandbox ini sandbox network hanya mengizinkan GitHub/npm/PyPI, jadi library disimpan lokal di `lemo-opuscar/` (sparse clone: panduan, `core/`, dan semua `STYLE.md`) dan binary pendukung di `vendor/`. Keduanya di-ignore Git.

```bash
sh scripts/setup-lemo-opuscar.sh          # library + ffmpeg 9 + headless Chromium + venv
eval "$(sh scripts/lemo-env.sh)"          # ffmpeg, browser, LIB, LD_LIBRARY_PATH
```

`scripts/lemo-env.sh` menyiapkan `PATH` (ffmpeg 9 statis dari wheel `imageio-ffmpeg`), `PLAYWRIGHT_CHROME` (Chromium dari paket npm `@sparticuz/chromium`), `LD_LIBRARY_PATH` (library NSS Amazon Linux 2023), `LEMO_ANGLE=swiftshader`, dan `LEMO_OPUSCAR_HOME`. `vendor/ffmpeg/bin/ffprobe` adalah shim kecil karena build ffmpeg statis tidak menyertakan ffprobe; `core/render/mux.sh` hanya menanyakan `stream=codec_type` dan `format=duration`.

### Film uji: Kucing Senja

`films/kucing-senja/` adalah film percobaan untuk menguji skill + plugin ini end-to-end. Gaya **Silhouette Rhythm**: seekor kucing berjalan di garis air pada senja, membeku di satu ketukan, menerkam, lalu melewati cakram matahari — murni Canvas 2D, 24 detik, 1920×1080, 30 fps, 100 BPM.

```bash
eval "$(sh scripts/lemo-env.sh)"
sh films/kucing-senja/build.sh           # sumber → kucing-senja.mp4
```

Yang dihasilkan: `kucing-senja.mp4` (−14 LUFS), `poster.jpg`, `subtitles_id.srt` (subtitle ditembakkan ke gambar, jadi sidecar-nya `subtitles_<lang>.srt`), `TREATMENT.md`, `CREDITS`, dan `build.sh` satu perintah. Semua suara (marimba, bass, shaker, foley air) disintesis lokal dengan numpy — tidak ada sample library, unduhan, atau API key. `node core/render/readcheck.mjs films/kucing-senja` dipakai untuk memeriksa waktu baca tiap teks (semua lolos).

Untuk memeriksa bentuk kucing sendiri: `node core/render/still.mjs films/kucing-senja 0 --q sheet=walk` (juga `stalk`, `pounce`, `carry`).
