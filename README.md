# 3d-animate

Animasi 3D sederhana (kubus berputar) durasi 3 detik untuk testing.

## Output
- `3d-animate.mp4` (720x720, 30fps, 3s)

## Render ulang
```bash
python3 render_animation.py
ffmpeg -y -framerate 30 -i frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 3d-animate.mp4
```
