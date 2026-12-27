# Lighting: reference vs ours

Measured lighting rules for the bridge short: shadow colour, key direction, character-card
shading, contact shadows, glow and the grade consequences, plus the two-tone implementation that
reproduces them. Numbers come from a private study of 67 reference frames (20 videos, 720x1280,
captions masked), 539 frames taken every 2 s for the grade stats, and 36 of our stills (540x960,
scaled to 720-wide equivalents where pixel widths are quoted). Ratios are shade/lit per channel in
linear light on the same surface. Full tables, method and crop paths are in
`lighting-measurements.md`; the original implementation recipe is in
`lighting-implementation.md`.

Status: the recipe below is implemented in `templates/bridge/` (`lights.ts`, `shade.ts`,
`cardshade.ts`, `build.ts`, `world.ts`, `cast.ts`) and its preset values have been tuned on
renders since. The template files are the source of truth for current values — golden, for
example, is now az 6 / el 7 rather than the recipe's az 15 / el 9, and day shade carries a lift.
Every measured "ours" number in this report is the pre-fix baseline the recipe was built against: flat
front light by day, no backlight at golden, shadows ~2x too dark and grey, heads grey in shade
and orange-dark at golden. Do not paste the original preset values over the tuned ones.

## 1. The rules that matter

- **Day shadow ≈ 0.5 × lit, keeping the surface's own hue with slightly more saturation.**
  Measured on wood Y 0.49-0.52 (0.37-0.65 overall), per channel R .54-.56, G .46-.50, B .47-.50 —
  slightly redder, saturation +.02-.13. Warm on wood, green on grass (Y .65), bluish only on grey
  metal (B ratio .81). Pre-fix ours was Y 0.25-0.38, deck B ratio .11-.18 (muddy orange), and
  paving went grey (sat .17 → .07, hue 40° → 176°).
- **Sunset shadow is a violet-blue replacement colour, not dimmed orange.** Shade/lit Y 0.15-0.27,
  per channel R .08-.15, G .16-.30, **B 1.35-3.04** — orange sand #db9044 shades to #5b5173. No
  additive light can raise blue 3x, so this must be a stylised shadow colour. Interior light
  patches are colour replacements too (a yellow patch on a green wall, B ratio 4.85).
- **Ratios like these need a shader that mixes a lit colour and a shadow colour.** Light
  intensities alone cannot produce them. That is the two-tone shading in section 4.
- **Key direction is camera-relative.** Az is measured from the view axis: 0° = sun straight ahead
  (backlight), 90° = side, 180° = behind the camera; estimates are ±15°. Reference day is mostly
  side-back from screen right (6/20 frames, az ~50-70°, el ~40-55°), frontal-soft for facade
  shots (7/20, el ~50-60°), or near-top (2/20); sunset is backlit in 10/15 frames (az 0-40°,
  el ~3-15°) with long
  shadows toward the camera. Pre-fix ours was front-lit in 29 of 41 camera keys (sun 116-163° from
  the view axis) and all 6 golden keys were 114-156° — no backlight at all.
- **Shadow edges are crisp; the softness is depth of field.** In-focus reference edges are 3-12 px
  @720 (0.4-1.7 % of frame width), the same range as ours (3-10 px). Foreground shadows look
  16-124 px soft only because of DOF blur. Keep a crisp shadow map; do not buy softness with a big
  light or blur radius (depth.md owns the lens blur).
- **No AO.** The reference has no SSAO-like darkening: contact is the ink line plus cast or blob
  shadows, with only small props getting a short ramp (a bowl: 25 % darker, gone in 8 px). Do not
  add SSAO — in postprocessing 6.37 it needs a NormalPass, a second full render that ignores the
  alpha-tested cards, and it adds grime the reference does not have.
- **Specular only on metal** (copper pot, cannon, armour, iron ball), as one soft broad highlight.
  Wood, ground and characters have none. There is no rim light on heads (rim ratio 1.02-1.04);
  sunset backlight reads as bloom and haze around silhouettes, not rim lines.

Why the pre-fix render failed, mechanically: shade was hemisphere + fill only, physically
(0.28, 0.36, 0.50) of the lit value, and the PBR-Neutral toe subtracts `x − 6.25x²` from every
channel whose minimum is below 0.08, crushing the small blue channel of warm shadows and greying
the stone. At golden the 14.5° sun added little to horizontal ground, so the ground sat at
shade level everywhere (V .30-.47, sat .74-.95 dark olive/brown, no light/shadow pattern; the
model put golden ground shade/lit at about (.55, .64, .81)). A
numerical model of the render path (`scripts/model.py`: three r175 Lambert + hemisphere +
directional, PBR-Neutral tone map, sRGB) reproduced the measured shadows and was used to solve
the preset values.

## 2. Characters under scene light

Reference heads (30 eye-checked) stay bright in every light: V median **.97** (range .86-1.0,
never below .86), tinted by the scene — saturation .03 by day, .23 at sunset, .21 at night. They
carry a soft side gradient toward the key, |grad_lr| median **.14** (.05-.36), a slightly brighter
top (grad_tb −.11), and they receive shadows and light patterns (a window stripe crosses a face in
i08) while dimming only a little. Measured head colours, which read as the light colour on white
albedo: day #f8f1ef / #f7f1f0, sunset #fddeb6 / #fde7d0, warm lamp #fcdfbd / #fbdeb5, moonlight
#b1ace7 / #edd9f7, window #d9b5e7. characters.md adds a soft lavender crescent on the shadow side
(0.88-0.89x, ×(0.92, 0.90, 0.96)) and a stronger torso gradient (1.0 → 0.55-0.66 at the far edge).

Pre-fix ours were flat (gradient .008, the pasted-on look of emissive 0.36), V .82 overall, grey
in shade (#ae9786, V .68) and over-orange at golden (#bd7c48 / #a46d41, sat .61-.62, V .64-.74).

Ground shadows: by day the reference uses a soft elliptical **blob** offset away from the sun
(Y ratio .52-.74, edge 3-12 px); at sunset, long soft figure silhouettes, DOF-softened; interiors
often have no shadow at all. Pre-fix ours cast hard full-silhouette shadows of the cards (rifles,
legs) in every light.

## 3. Glow, haze, sky and grade

Local-light glows are small and tight (street lamps r50 12 px @720, lanterns r50 42 px, moon
r50 30-38 px; full table in the measurements file). The one glow our film needs is the golden sun:
core ~90 px, r50 188 px in s09 — aim r50 ≈ 13-26 % of frame width at the frame edge, with the
bloom settings from depth.md 6.4.

Distance haze takes the scene colour: day blue (hills #94cefe, cliffs lavender #a7a3af), sunset
pink/peach (#db9594, #d1a57c), night violet fog #877aea. Day sky at frame top is saturated blue
(#238bf4 / #0a6beb / #377ff1 / #5ca3e0, sat .59-.96) over a pale horizon (#b5d9fb-#f1e3d4);
pre-fix ours was washed out (#8bb5e6 / #9abfe9, sat .34-.40, no gradient). Exact sky and fog
values live in depth.md 2.2/6.5 and are merged into the `LIGHTS` preset table.

Grade consequences (full table in the measurements file): reference day L* p2 15.5, p98 95.3,
vivid fraction .28, dark band warm (hue 39°, C 12.4); pre-fix ours L* p2 1.2, p98 79.6, vivid
.05, darks grey (C 4.1). Sunset and night split warm brights against violet darks (split_b +26
and +17; ours golden +4.2 with orange darks). The two-tone shadow colours fix the dark-band hue
and chroma — warm by day, violet at sunset; exposure and highlights belong to grade.md.

## 4. Implementation (as built in templates/bridge)

- **Two-tone world shading** (`shade.ts`): every world material from `lam()` / `toLambert()` is
  wrapped by `twoTone()`, giving `albedo × mix(shadeCol, litCol, sunTerm)`, where `sunTerm` is
  the real shadow-map visibility × a soft N·L terminator. The sun visibility is captured inside
  three's own light loop (the `LFB` chunk patch, guarded by a throw if the chunk changes), so
  nothing is computed twice. Hemisphere/fill no longer feed patched materials. The current
  `shade.ts` also carries a warm bounce on shaded camera-facing faces (golden only), an albedo
  saturation control, a per-material lift factor, and `untone()` tone-map inversion for self-lit
  colours that must land on a measured on-screen target.
- **Presets** (`lights.ts`): one `LightPreset` per time of day holding the camera-relative sun
  az/el, linear lit/shade/lift multipliers, terminator and side terms, character tint/floor/
  gradients, blob colour and `actorShadow`, the depth.md sky/fog fields, three-light colours for
  unpatched materials, and shadow bias. Current tuned anchors: day az 75 / el 48, golden az 6 /
  el 7 (backlit, long shadows toward the camera, sun disc and halo shown at golden). Per-shot
  `sunAz` / `sunEl` overrides exist where the preset cannot work: shot 2 front-lit at az 120,
  golden shots 11 and 12 moved to az −70 / el 8 and az −30 / el 18 because a low sun ahead puts
  the park lawn in tree and house shadow.
- **Character cards** (`cardshade.ts`): `cardShade()` replaces the emissive look — no emissive,
  scene tint, a bright floor so shadow only dims the card to `charShade` (0.86 day / 0.88
  golden), a side gradient toward the sun (head ~14 % on screen at the far edge, torso ~10-15 %;
  the drawing already carries a painted crescent, so the shader adds only part of the preset
  gradient), a lavender far side, and a slightly brighter top. At golden it also adds a thin
  inner warm rim on the sun-facing head/torso silhouette — inside the ink line, not the offset
  rim line the reference lacks. Predicted with peach skin #f7d6b6: day lit head #ecc6a4 (V .93),
  in shadow #e2bb9c (V .89) against the old #ae9786 (V .68). The head/torso split (v 0.565-0.6,
  head centre 0.69) assumes the 600x1000 card; adjust if characters.md changes the proportions.
  `charTint` values are the measured light colours for white heads, applied at partial strength
  (`TINT_K` 0.55, value-normalised) so peach skin stays clean; the full-strength peach-skin
  equivalents would be golden [1.0, 0.88, 0.76] and day [1.0, 0.97, 0.96].
- **Contact blobs and card shadows** (`cast.ts`): standing cards get a tight multiply contact
  pool under the feet (0.52 × 0.4 m, blue-violet, ~.5 on screen at the core) so nobody floats,
  drawn after the ground (renderOrder 0.5) and before the cards (renderOrder 1). By day there is
  also a lighter soft tail stretched away from the sun (width 0.72 m, length from
  1.6/tan(sun elevation), capped) in place of a cast shadow — at az 75 the sun is ~15° off the
  card plane and would throw a thin sliver. At golden the cards cast real long silhouettes plus
  the contact pool. This refines characters.md's "keep the cast shadow + blob". The card material
  keeps `alphaTest: 0.5`, `receiveShadow` (so `sunVis` dims it only to the bright floor) and the
  RGBADepthPacking custom depth material; `alphaToCoverage` is off because it left 1 px
  sky-depth seams on blurred far cards.
- **Metal and water**: iron/steel are `twoTone()`-wrapped `MeshPhongMaterial`, so they keep one
  specular highlight, shadow-masked because the sun colour is multiplied by `sunVis`. The river
  has its own shader on the same `sunVis` capture: diffuse × mix(water shade colour, white,
  `sunVis`), so the bridge shadow on the water takes the preset's water shade colour.
- **Shadow map**: keep PCFSoft at 4096 with the focus-fitted frustum
  `Rr = clamp(dist·1.15 + 7, 12, 95)` (texel 2Rr/4096, 6 mm close-up to 4.6 cm wide; in-focus
  edges stay 3-10 px @720, matching the reference 3-12). No PCSS or big blur radii — DOF supplies
  foreground softness. Bias: day `bias −0.00025`, `normalBias 0.015·Rr/12`; golden
  `bias −0.0006`, `normalBias 0.03·Rr/12` against acne on grazing ground — with two-tone colours
  acne shows as violet speckles, so check the swing shot first. Golden shadow reach needs a wide
  frustum (a 2 m card throws ~13 m at el 9°, ~16 m at the current el 7°; `world.ts` floors `Rr`
  at 30 for golden). Variance shadows (`radius 3`, `blurSamples 12`) are only a fallback if edges
  still look too crisp after DOF; they cost a blur pass and light bleed is acceptable at these
  ratios.

## 5. Calibration targets

After any preset change, re-render the test stills (b_100, b_1810, b_1900, c_1450, b_1500,
b_1680, c_1745) and re-run the measurement scripts in `references/lighting`
(`scripts/run_auto.py`, `scripts/run_pairs.py` — re-pick the pixel boxes if framing moved —
`scripts/heads_ours.py`, `scripts/grade.py`). Targets:

| Measure | Target |
|---|---|
| Day deck/paving shade/lit Y | **.45-.55**; per-channel R ≥ G ≈ B; saturation not lower than lit |
| Golden ground lit | V ≥ .75, hue 25-35° |
| Golden shade | B ratio ≥ 1.3 (aim 2-3), hue 240-260° |
| Heads | V ≥ .86 everywhere, \|grad_lr\| .10-.17, grad_tb −.05 to −.13 |
| Day dark-band chroma | C ≥ 10, hue 20-60° |
| Sunset split_b | ≥ +15 |

If a shade ratio misses, scale that channel of `shade` by target/measured and repeat; the
Neutral toe makes it slightly non-linear, so two rounds are usually enough.

## 6. Priorities (do not regress)

Ranked by visual impact when the recipe was written; all five are implemented, so this is now the
order to protect when tuning:

1. **Two-tone shadow colours** — day shadows warm at Y ~.50 with saturation kept instead of
   grey-muddy Y .25-.38; golden shadows violet-blue (B ≈ 3x lit).
2. **Golden as backlight** — camera-relative low sun plus the depth.md sunset sky and sun disc:
   long shadows toward the camera, lit ground V ≥ .75, violet shade, sun glow at the frame edge.
3. **Card shading** — no emissive, per-scene tint, bright floor .86-.88, side gradient toward
   the sun, lavender far side; heads stop going grey or orange-dark.
4. **Day key from the side, frozen per shot** (az 75 / el 48) — shadows run across the frame and
   facades get a lit and a shade side instead of flat front light. Sky/fog (depth.md 6.5) ranks
   alongside this.
5. **Character ground shadows** — tight multiply contact pool under every standing card, plus a
   soft tail away from the sun by day; card casting off by day, on at golden. Metal highlights
   are a small extra.

## Detail Files

- `lighting-measurements.md` — full evidence: method, per-frame key-direction table, same-surface
  shadow pairs, penumbra and contact measurements, head statistics by light, glow table, grade
  table, comparison-crop and study-file paths. Open when a number above needs its source, when
  re-running the measurement scripts, or when lighting a new case (night, interior) from the
  reference.
- `lighting-implementation.md` — the original section 9-10 recipe verbatim: starting preset
  values with predicted colours, the two-tone and card shader code, build/world/cast wiring,
  shadow-map and no-SSAO rationale. Open when re-implementing in a fresh project or auditing why
  a value was chosen; current tuned values live in `templates/bridge/lights.ts`, not there.
