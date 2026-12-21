---
name: Blender Rust
description: Create and edit 3D animations with Blender scripting and Rust tooling in this repo (headless-friendly). Use when asked to generate 3D scenes, render animations, or build Rust helpers for animation workflows.
---

## When to use
Use this skill for requests like:
- "buat animasi 3D" / "render animasi"
- "pakai Blender" untuk membuat scene/animasi
- "pakai Rust" untuk tooling/generator terkait animasi

## Repo layout
- `render_animation.py` - contoh render 3D sederhana (matplotlib fallback)
- `render_walk.py` - contoh animasi 2D/animatif
- `.github/workflows/opencode-animation.yml` - workflow untuk render via GitHub Actions
- `scripts/render_blender.py` - Blender Python script (headless) untuk render animasi cube 3 detik
- `rust/` (opsional) - helper CLI Rust untuk generate config/frame metadata

## Preferred approach
1. **Blender-first (3D nyata)**: gunakan `scripts/render_blender.py` dengan `blender -b`.
2. **Fallback (tanpa Blender)**: gunakan script Python yang sudah ada (`render_animation.py`).
3. **Rust helper (opsional)**: gunakan `scripts/setup_rust_helper.sh` bila perlu utility Rust.

## Blender headless render
Jalankan dari root repo:

```bash
blender -b -P scripts/render_blender.py -- --out out/blender-cube.mp4 --duration 3 --fps 30
```

Output yang diharapkan:
- `out/blender-cube.mp4`

Catatan:
- Script ini membuat scene cube sederhana, lampu, kamera, dan keyframe rotasi.
- Jika Blender tidak ada di environment lokal, pakai GitHub Actions workflow yang sudah disediakan.

## Rust helper
Script setup (membuat project minimal bila belum ada):

```bash
bash scripts/setup_rust_helper.sh
```

Lalu build:

```bash
cargo build --manifest-path rust/animgen/Cargo.toml
```

Gunakan Rust helper untuk menghasilkan metadata/config (contoh):
```bash
./rust/animgen/target/debug/animgen --fps 30 --duration 3 --name cube
```

## Workflow untuk GitHub Actions
Lihat `.github/workflows/opencode-animation.yml`.
Workflow ini:
- install Blender + ffmpeg
- render animasi via Blender script
- upload artifact MP4
- (opsional) commit hasil render balik ke repo saat `workflow_dispatch` dengan input `commit_result=true`

## Guardrails
- Jangan hapus file animasi yang sudah ada kecuali diminta.
- Simpan output baru dengan nama jelas (mis. `walking-person.mp4`, `out/blender-cube.mp4`).
- Untuk CI, pastikan path output konsisten dengan workflow artifact.
