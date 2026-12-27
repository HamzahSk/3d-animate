# Textures: implementation recipe (detail for textures.md)

The original procedural-painting recipe behind `textures.md`: painter parameters, the `world.ts` /
`build.ts` wiring as first written, shot-level tuning rules and the CPU-prototype validation. Open when re-implementing in a fresh project or auditing why a value was chosen.

Status: this recipe is implemented in `templates/bridge/` — painters and helpers in `paint.ts`
(`planksHD`, `beamHD`, `stoneHD`, `cobbleHD`, `roofHD`, `grassHD`, `facadeHD`, `waterNear`/`waterFar`,
`cloudHD`, `chainHD`), water/sky/cloud wiring in `world.ts`, facade/roof/stone calls in `build.ts`,
and sky/water/cloud colour presets in `lights.ts` (`LOOK`). Values have been tuned on renders since
(e.g. deck fills and gap width, `cobbleHD` at 2048 px, iron as a Phong material, a 5-stop sky), and
the line numbers below are as of the study. The template files are the source of truth for current
values; do not paste the original numbers or code over the tuned ones. The study's appendix code
(`proto/paint_recipe.ts`, type-checked with `tsc --strict`) is therefore not reproduced here — the
painters live in `paint.ts`. The one piece not carried over is the original 4-stop `SKY` constant and
its CPU checker `skyAt`, kept at the end of this file; the shipped sky is the 5-stop `LOOK` preset.

## 1. Implementation recipe (our stack: three.js 0.175, Lambert materials, CanvasTexture via `ctex`)

All painters were in `proto/paint_recipe.ts`; they are now in `templates/bridge/paint.ts`. They use `ctex(key, w, h, (g, r) => ...)`
and `rng` exactly as `paint.ts` does, and need no images. `tsc --strict` passes. The helpers (`U`, `wrapX`, `wrap2`, `rr`, `blotch`, `grain`, `nail`) and painters were pasted into
`paint.ts` next to the old painters, importing the local `ctex` / `rng`. All painters tile seamlessly in x, and scattered marks also wrap in y.

### 1.1 Parameters at a glance

| Painter | Canvas | Covers | Colours / strokes (key values) |
|---|---|---|---|
| `planksHD()` | 2048² | 2 m x 2 m, 8 boards of 256 px (0.25 m) | **Boards:** fills #efbd82 #e8b47a #f4c58b #e3ae74 #ecb97e (L* 75-82, std 2.6, hue 71-75°). With the study-time pipeline the lighter set in 5.4 applied; 5 drift blotches per board (r 120-260, x3 stretch, α 0.08-0.12); 10 grain strokes (500-1500 px long, amplitude 2-7, lw 1.5-3.5, rgba(140,82,36,.13) or light rgba(255,238,205,.14)); knot on 35 % of boards. **Edges:** sunlit lip 3 px rgba(255,238,200,.35); shaded lip 18 px gradient to rgba(80,35,10,.24). **Joints and nails:** 1 butt joint per board (6 px #66300f) with 4 nails (r 5, #3a2212 plus a glint); joist nails every 1 m. **Gaps:** 8 px #66300f plus a 1 px rim rgba(102,48,15,.5) (about 4 % of the pitch, as measured) |
| `beamHD()` | 1024x512 | 3 m x 1 m | 7 timbers (0.143 m), fills #a8743f #9e6b39 #b07a44; 6 grain strokes, α 0.12-0.16; top lip rgba(255,235,195,.30); bottom shade rgba(60,28,8,.26); seams #4a2510; one joint per timber with 2 bolts #2f2a2a |
| `stoneHD(key, cols, mortar)` | 1024² | 2 m tile: 0.25 m courses | towers ["#ddd0bf","#d3c5b3","#e5d9c9","#cabba8"], mortar #a39584; joint 7 px (5.5 %); blocks 200-360 px, running bond; top bevel 6 px α 0.22, left 4 px α 0.10, bottom 5 px rgba(70,55,45,.14); 16 speckles (r 1-2.2); cracks on 15 % of blocks; per-block ±7 % tone |
| `cobbleHD()` | 1024² | 4 m: 24 courses of 0.167 m | joints #8c7e69; setts 48-72 px, radius 7-12, #c4baa8 #b9ae9b #cfc5b3 #b3a793 #c9bfae #bdb4a6; light top-left and dark bottom-right gradient (α 0.20 / 0.16); no rim |
| `roofHD(col, slate)` | 1024² | 4 m: 0.25 m courses | tiles 77 px (slate 52); ±10 % tone per tile; pan gradient; joint 2 px α 0.22; lip light 3 px; course shadow 5 px rgba(55,22,18,.32); **no INKL outline** |
| `grassHD()` | 1024² | 4 m | base #73b23d; 16 patches r 120-320 (#8cc650 / #5c9a30 at α 0.35); 1400 V-tufts (7-16 px, lw 2); 12 flowers r 3.5 (#f7f3e8 #f4d24a #f3a9bb) |
| `facadeHD(key, wm, hm, o)` | 96 px/m (cap 2048) | same options as `facade()` | plaster blotches r 0.4-1.5 m (α 0.05-0.07), hairline cracks, plinth 0.45 m; timber #6e4a30, 0.18 m, with posts; windows 0.85x1.25 m: trim #f7f2e8 0.08 m with a 1.5 px rgba(60,45,40,.6) line; glass #8d9cdb to #5761a8; 2 glints at 45° (0.07 / 0.035 m, white α 0.5); curtains on 35 % (#f5c4c8 #f3e3c6 #d7e6cf); louvred shutters (slats every 0.06 m); brick at true size 0.25x0.085 m on #e9d3b4 |
| `waterNear()` / `waterFar()` | 1024² data texture (R crest, G trough, B glint) | 8 m and 40 m | arcs 18-44 px, sag 0.3-0.45 w, lw 3-5, random rotation; trough at +1.5 lw; near has 28 arcs and 5 glints, far 220 arcs and 30 glints; glints 40-140 x 1.2-2.4 px. Set `colorSpace = THREE.NoColorSpace` |
| `cloudHD(seed, pal)` | 1024x512 | one sprite | 6-9 lobes biggest in the middle, plus a crown; 3 layers: underside (blur 6), mid shifted (-.04, -.12)r x0.9 (blur 8), lit shifted (-.10, -.26)r x0.72 (blur 10); flat bottom fade 24 px; `CLOUD_DAY` #fbf8f1 / #e1e5f3 / #c3cbe9, `CLOUD_GOLD` #ffd2a8 / #f2a08f / #a98fc4 |
| `chainHD()` | 256x1024 | 4 faces x 2 m | background #262c3e; face-on rings lw 15 #5f6880 with #20263a edges; highlight arc lw 5 #d4d6de (upper left); glint #fbfaf4; edge-on links #56607a with stripe #c9ccd6 |

### 1.2 `world.ts` changes (file and lines as of this study)

1. **Deck top, line 194.** Change the uv to `ZS.flatMap((z) => [0, z / 2, 2.5, z / 2])`. On line 209, change the
   material to `lam("planksHD", () => ({ map: planksHD() }))`. Afterwards set `map.anisotropy = 16` (WebGL clamps it).
2. **Deck side, line 209.** Give `this.deckSide` its own `lam("deckSide", () => ({ map: beamHD() }))`. Do not swap
   `M.wood`: posts, ribs, rails and the sign use box UVs, and the 7-timber layout would be wrong there. Lift `M.wood`
   itself by editing `beam()`:
   - base `#6b4428` becomes `#a8743f`;
   - strokes `rgba(40,22,12,.45) lw 2` become `rgba(85,48,20,.16) lw 2-3`.
   This keeps any wood above L* 25 in shade.
3. **Materials, lines 127-134.**
   - `M.grass` uses `grassHD()`, `M.cobble` uses `cobbleHD()`.
   - `M.wall` uses `stoneHD("wallHD", ["#c9bcaa","#bfb19f","#d1c5b4","#b8aa97"], "#958776")`.
   - `M.cope` uses `stoneHD("copeHD", ["#e6dccd","#ddd3c3","#ece4d6","#d6cbba"], "#aea293")`.
   - `M.tower` uses `stoneHD("towerHD")`, which defaults to the tower colours.
   - **`M.iron` colour `#2c2f36` becomes `#4b5468`.**
   - Line 217: `chainM` map is `rep(chainHD(), 1, 1)`.
4. **Water, lines 185-188, plus the per-frame line about 283** (`this.waterMap.offset.set(...)`): replace the material with this shader:

```ts
const wNear = waterNear(), wFar = waterFar();
for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
this.WU = {
  wNear: { value: new THREE.Color() }, wMid: { value: new THREE.Color() }, wFar: { value: new THREE.Color() },
  wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
  wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
};
const waterM = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.9 });
waterM.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, this.WU);
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", `#include <common>
varying vec3 vWP;
uniform vec3 wNear, wMid, wFar, wCrest, wTrough, wGlint;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`)
    .replace("#include <map_fragment>", `
  vec3 V = vWP - cameraPosition;
  float d = length(V);
  float dep = asin(clamp(-V.y / d, 0.0, 1.0));        // depression angle of the view ray
  float f = 1.0 - smoothstep(0.0, 0.42, dep);         // 1 at the horizon .. 0 at 24 deg down (spreads over the frame)
  vec3 c = mix(mix(wNear, wMid, smoothstep(0.0, 0.55, f)), wFar, smoothstep(0.55, 1.0, f));
  vec2 p = vWP.xz + vec2(0.35 * wTime, 0.0);          // slow river, 0.35 m/s along +x
  vec4 mk = mix(texture2D(wNearTex, p / 8.0), texture2D(wFarTex, p / 40.0 + 0.37), smoothstep(25.0, 90.0, d));
  c = mix(c, wTrough, mk.g * 0.6);
  c = mix(c, wCrest, mk.r * 0.7);
  c = mix(c, wGlint, mk.b * (0.3 + 0.5 * f));
  diffuseColor.rgb = c;`);
};
const wm = new THREE.Mesh(quadUp(-900, 900, -30, 30, 1, 1, -D0), waterM);
// per frame: this.WU.wTime.value = t; and set the six colours from the light preset (table below)
```

Water colours per light. The day and golden values were checked in the preview (1.6):

| Preset | wNear | wMid | wFar | wCrest | wTrough | wGlint |
|---|---|---|---|---|---|---|
| day | #0c5a8c | #1679ad | #2a9cc8 | #5fcfe6 | #0a4774 | #e8fbff |
| golden | #23306a | #3e5594 | #b98a9e | #d9a088 | #1a2350 | #ffe2b0 |

5. **Sky, lines 102-107 and 279.** Use 4 stops by elevation in place of `mix(hor, top, pow(h, .55))`:

```ts
this.skyMat = new THREE.ShaderMaterial({
  uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
              c3: { value: new THREE.Color() }, e: { value: new THREE.Vector3() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 c0, c1, c2, c3; uniform vec3 e; varying vec3 vP;
    void main(){ float el = asin(clamp(vP.y, -1.0, 1.0));
      vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
      c = mix(c, c2, smoothstep(e.x, e.y, el));
      c = mix(c, c3, smoothstep(e.y, e.z, el));
      gl_FragColor = vec4(c, 1.0); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
// per frame (replaces top/hor): const S = SKY[s.light]; const u = this.skyMat.uniforms;
// S.c.forEach((h, i) => u["c" + i].value.set(h)); u.e.value.set(...S.e.map((deg) => (deg * Math.PI) / 180));
```

   Keep `L.fog` for the fog. Its colour should sit near `c0` of the active preset: day #d8ecf7, golden #ffd08a.

6. **Clouds, line 119 and lines 282-283.** Build two sets: `cloudHD(i % 4, CLOUD_DAY)` and `cloudHD(i % 4, CLOUD_GOLD)`.
   Swap the map per light, and drop the `#ffd6b8` multiply tint. The sprite aspect stays 2:1 (w, w/2).

### 1.3 `build.ts` changes

- Lines 204-205, 300-301: change `facade(...)` to `facadeHD(...)`, keeping the same options.
- Line 196: change `roof(col)` to `roofHD(col, col === "#5b6470")`.
  - Lift the roof palette in `STYLES` towards the reference: #b5503c to #d27a62, #8a4a3a to #b8644f, #a35a3a to #c9775a,
    #6b5a7a to #8e7aa0, slate #5b6470 to #8f97a8.
  - The reference terracotta measures #dc8872 / #c87563, and slate #bdbfc6 / #9292a4.
- Line 286: change the church tower `stone("tstone", ...)` to `stoneHD("tstoneHD", ["#e2d8c2","#d6cbb2","#ece3cf","#cfc4aa"], "#a99d8b")`.

### 1.4 Shot-level rules (for whoever tunes lights)

- **Sunlit deck:** L* 72-80 on screen.
  - The study-time albedo-to-screen transfer, measured on the deck, was about **-8 L\* and +7 C\***: fills #c68a52 / #b97c46 /
    #d39a5f / #bf8550 (L* 62 mean) land at #b77a37 / #a46826 / #c28844 / #ac6d29 (L* about 54) in b_100 and b_380.
  - So unless lighting or grade lifted exposure, the recipe used the lighter fills
    `["#fdd3a0", "#f7ca96", "#ffdaa8", "#f2c48e", "#fad09b"]` (L* 82-89, C* 30-35). These were expected to land at L* 74-81,
    C* about 40.
  - The default fills in `paint_recipe.ts` (L* 75-82) assumed a neutral pipeline.
  - If the deck is still short, raise the albedo before the sun.
- **Shade:** timber at L* 27-35, deck shade at L* about 45, iron no lower than L* 19. Only ink and gap cores may go darker.
- **Painted lines:** 3-5 px at 1080, and at most half the ink outline's contrast.

### 1.5 Acceptance checks

The check table lives in `textures.md` section 5; it is not repeated here.

### 1.6 Prototype check (CPU preview, `proto/views_inline.html`, 540x960, 4x4 supersampled)

**River**, camera 6 m above the water, pitch 8°, vfov 36°:

| Heading / light | Gradient, top to bottom | Crest area far / mid / near | Marks per 100² | Width (p90) | Height | Aspect | Crest ΔL* |
|---|---|---|---|---|---|---|---|
| along the flow, day | #2e9dc8, #2591be, #1575a9, #0d5c8e, #0c5a8c | 1.6 / 1.0 / 0.8 % | 1.75 | 10 (28) px | 4 px | 4 | +12.3 |
| across, day | | 1.6 / 1.0 / 0.8 % | 1.64 | 10 (30) px | 4 px | 3 | +12.6 |
| golden | | | | | | | +16.4, before the crest was lowered to #d9a088 |

All of these are inside the reference ranges in `textures-measurements.md` 3.11. Mark width is at the low end, so widen the arcs by about 20 % if
they look small.

**Deck** from the 0.36 m lens: boards L* 74-76, gaps 2-4 % of the pitch, gap depth 52 L*. I then lightened the gap
core to #66300f, which should bring the depth to about 45 (reference 40-48). At 0.5-0.9 m the gap FWHM is about
24 px, 3.2 % of the pitch.

## Original `SKY` stops and `skyAt` (superseded by `LOOK` in `lights.ts`)

On-screen targets from the study: day stops by elevation `#d8ecf7` (0°), `#8ccbf8` (3°), `#4aa3f2`
(12°), `#2a7fe6` (30°+); golden `#ffd08a` (0°), `#ffad7e` (4°), `#e9849a` (14°), `#8c78c4` (32°+),
smoothstep-interpolated in linear light between elevations `[0, 3, 12, 30]` / `[0, 4, 14, 32]`.
`skyAt(preset, elevationDeg)` was the CPU copy of that interpolation (hex to linear, smoothstep mix
per stop, back to sRGB 0-255) for checking preview strips without rendering.

