# Fisika & Math Lyrics

Kinetic typography 30,7 detik, 1080×1080 (1:1), tema fisika & math:
papan blueprint, parabola `y = x²`, waves sinus/kosinus `v = λf`,
lingkaran satuan trigonometri, vektor `F = m·a`, pendulum + pegas
Hooke, orbit atom, prisma + spektrum, lintasan proyektil + medan
magnet, kolase rumus `∫ π √ ∞ E = mc²`.

Satu dunia 3D kontinu Three.js, kamera rail smooth tanpa cut
(dolly3d), satu hero per frame (iart motion-art-direction), glow
neon berlapis, garis kurva draw-on, underline kata kunci, waves
beranimasi, partikel titik data. `renderAt(t)` deterministik —
elemen `visible=false` sebelum cue liriknya.

## Render

Render di GitHub Actions (`.github/workflows/fisika-math-render.yml`),
test **12 fps** dulu, final 30 fps hanya setelah disetujui.
Hasil CI **silent**: audio referensi tidak dicommit ke repo
(lisensi), dimux lokal setelah artifact diunduh.

Lokal (bila perlu): `npm ci && npx playwright install chromium && npm run render`,
atau `npm run stills` untuk QC frame.
