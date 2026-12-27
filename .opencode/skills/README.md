# Skill Animasi Rocky

Skill animasi yang dipakai Rocky (asisten Aza) untuk project ini, diexport dari
`~/workspace/custom-skills/` pada 2026-12-27 atas perintah Aza. Hanya skill
animasi; skill non-animasi tidak ikut.

| Skill | Fungsi | Sumber asli | Lisensi |
|---|---|---|---|
| `claude-animated-shorts` | **Acuan utama**: short cerita kartun 2D di dunia 3D (billboard terlit, ink outline, kamera glide, DOF, QA stills) | [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | MIT |
| `animasi-stickman-3d` | Karakter 2D datar di set 3D, kamera tidak pernah diam, caption 1–2 kata, render HyperFrames | Skill yang diupload Aza | — |
| `bang-motion` | Motion graphic sinematik browser (HTML/CSS/GSAP), engine karakter kartun berakting | [bangtutorial/bang-motion](https://github.com/bangtutorial/bang-motion) | MIT |
| `3d-toy-character` | Karakter 3D toy material lembut, studio lighting, squash-and-stretch (HyperFrames + Three.js) | [phantomtonyt/motion-design-skills](https://github.com/phantomtonyt/motion-design-skills) | MIT |
| `hand-drawn-cartoon` | Kartun storybook hand-drawn: outline tinta bergetar, paper grain, akting ekspresif | [phantomtonyt/motion-design-skills](https://github.com/phantomtonyt/motion-design-skills) | MIT |
| `procedural-ik` | IK prosedural zero-rig di three.js: solver 2/3-bone, gait controller, foot planting | [Keeno-Corp/paprika3d](https://github.com/Keeno-Corp/paprika3d) | MIT |
| `threejs-animation` | Animasi Three.js: keyframe, skeletal, procedural motion, clip blending | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | MIT |
| `blender_true_3d_animation` | Episode animasi Blender 3D asli, style + pencahayaan konsisten, render GPU | Skill buatan Rocky dari kerja project ini | — |
| `hybrid_animation_render_qa` | QA animasi hybrid 2D-di-3D terhadap koreksi gerakan + render murah di CI | Skill buatan Rocky dari kerja project ini | — |

## Catatan adaptasi Aza

- **claude-animated-shorts** adalah acuan utama animasi hybrid Aza mulai
  2026-12-26, dengan adaptasi (detail di akhir `SKILL.md`-nya): karakter anime
  Dito + kucing tabby (bukan bean-head), cerita selalu orisinal, caption
  Indonesia 1–2 kata tetap dipakai, render HyperFrames GitHub CI (cache, test
  12 fps, kompres maks ~5 MB per 10 detik 1080p) bukan Remotion 2K, format
  test 10 detik dulu.
- **animasi-stickman-3d**: desain karakter beda dari skill aslinya — karakter
  2D gaya anime (anak hoodie teal + ransel oranye + kucing tabby), bukan
  stickman kepala bulat; aturan lain tetap.

Atribusi dan file LICENSE tiap skill dipertahankan di folder masing-masing.
