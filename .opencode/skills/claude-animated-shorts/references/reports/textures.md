# Textures: reference surface painting vs ours, and how to paint ours procedurally

Measured surface-painting rules for the bridge short, from a private study of 91 reference frames
(14 videos) against 61 of our test stills. All pixel numbers are at 1080x1920 (reference 720p scaled
x1.5, our 540x960 previews x2); hex is sRGB, L*/C* are CIE Lab (D65), FWHM is a painted line's width
at half depth and "edge" its 10-90% ramp. Full tables, method and study-file paths are in
`textures-measurements.md`; the original recipe is in `textures-implementation.md`.

Status: the recipe is implemented in `templates/bridge/` — HD painters in `paint.ts`, water/sky/cloud
wiring in `world.ts`, facade/roof/stone calls in `build.ts`, sky/water/cloud presets in `lights.ts`
(`LOOK`) — and tuned on renders since. The templates are the source of truth for current values
(deck fills and gap width, `cobbleHD` at 2048 px, iron, the 5-stop sky all differ from the study).
Every "ours" number below is the pre-fix baseline the recipe was built against. Do not paste the
original values over the tuned ones.

## 1. Bottom line

The reference paints every surface as a few flat colour fields. Painted lines (board gaps, mortar,
tile joints) are thin, about 3-5 px at 1080p. Sun and shade sit in a narrow, bright, saturated range,
and only big shapes vary in tone. Pre-fix ours missed in five ways:

1. **Too dark.** Deck at L* 50 vs reference L* 72-80; iron and side beams at L* 3-7, where the
   reference never goes below L* 19.
2. **Too dull.** Sky C* 22-29 where the reference has 40-89; golden sky a grey-mauve at C* 16-19.
3. **Lines too heavy and blurry.** Gaps and mortar 1.5-2.5x too wide, edge ramps 4-6 px.
4. **Water texture wrong.** Ripple marks spread evenly at 4-12% area, forming vertical streaks,
   with no depth gradient.
5. **Flat clouds.** One flat tone vs the reference's three tones with a lavender underside.

The fix is procedural Canvas2D painters at higher texel density (section 4), a depression-angle
water shader, an elevation-stop sky shader, and three-tone cloud sprites. Its water and deck output
was measured in a CPU preview against the reference numbers before implementation (detail in
`textures-implementation.md`).

**Painted-line rule (all surfaces):** texture lines are thinner and lighter than the geometry ink
outline — about 0.7-0.9x its width and at most half its contrast — so surfaces never compete with
silhouettes. Reference: plank gaps FWHM 3.6-4.8 px near / ΔL* 25-48, mortar 2.8-4.5 / 14-21, tile
joints 3.3 / 10, clapboard 3.0-4.1 / 15-19; ink outlines 4.1-5.8 / 23-55 (#32221f / #4c3234).

## 2. Surfaces

### Deck planks
Reference sunlit boards #f8bb60/#dea04b, #e28c29/#db983e, #ffab49/#fe983b (muted ship deck
#cd9a66/#bf8c5c), median L* 61-74, C* 35-68; target on screen L* 72-80. Shade bands #7d4e1c/#875c27,
porch under roof L* 45; golden dock L* 51, deck L* 35. Pre-fix ours L* 50-54 (golden L* 20), 20-25
too dark and slightly over-orange. Board-to-board L* std 1.2-4.2 (ours 5-6, a staircase of fills);
within-board grain std 1.3-2.6, broad and soft — dark grain strokes must never read as extra gaps.
Gaps: FWHM about 4.6-5.5% of board pitch (core ~3.3%), 3.6-4.8 px near and 3.3-3.5 mid/far (they
fade rather than thin), colour #571e00-#6b2903, ΔL* 40-48 in sun, 17-37 in shade/golden/DOF; ours
were ~12% of pitch at half the contrast. Board edges carry a sunlit lip (+4..+7 L*) on one side and
a shaded lip (-3..-6) on the other. Small dark nails, rare knot rings, butt joints; fine noise
0.5-0.8, same as ours — keep it clean, no photographic grain.

### Wood walls, hulls, side beams
Painted clapboard: aqua #a0c5c5 with lines #72a0aa/#57797a, FWHM 3.0-3.1 px, ΔL* 15-19, every
23-28 px; purple #7a3c70 with 4.1 px lines. Painted hull planks #d33414/#b82e10, C* 77, almost no
lines. Timber in shade/lamp light stays L* 27-30 (#692c1a/#883b1c, #642717/#411513). Pre-fix our
deck side beam was #231001, L* 6.7 — a flat black band 20-25 L* darker than any reference timber,
with no plank structure. `beamHD` paints 7 timbers with grain, lips, seams and bolted joints; posts,
ribs, rails and the sign keep box UVs, so do not swap the shared wood material for it.

### Stone, brick, cobbles
Reference blocks are neutral and light: bridge wall #c2b2a5/#9a8c7f with #f4e2c6 highlights, castle
#cdbdb0/#9c908f (shade #533f47), flagstones #c4b6b3 family, plaza slabs #eadabc/#d7c5aa; C* 5-16,
L* 60-73. Mortar #87796c-#6c5b52, FWHM 2.8-4.5 px, depth 14-21, edge 2.1-2.9. Light top bevel about
+5 L*, dark bottom about -3; dark/light speckles 2-4 px, hairline cracks, chipped corners. Brick
#cf5e30/#dca55f on light mortar #f6d9b1, L* 67, at true size 0.25x0.085 m (ours were 1.2 m long).
The reference has no cobbles — ground is flat slabs or dirt with pebble dabs. Pre-fix ours: tower
L* 52, C* 18.5, mortar #503f26 at 5.4-9.4 px, and cobbles a regular ellipse grid with dark rims
(L* std 20) reading as polka dots. `stoneHD`/`cobbleHD` use neutral lighter blocks (C* ~10, L* ~75
in sun), thin light joints (ΔL* ~18) and staggered setts with no rim.

### Facades, windows, shutters
Reference walls: cream plaster #f3e6d2, salmon #e58e6e, red #df585d, timber #804937/#785248, aqua
clapboard #a3cdc7/#b4dbd4 with trim #fceed5 at L* 81. Trim white/cream with a thin dark outline.
Glass is mid-tone blue-violet #7b7ea0/#6670b0 with light reflections #a9c2d2/#9ebacd and two diagonal
glints — never near-black (pre-fix ours rendered near-black in shade). Shutters louvred violet-blue
#816e89/#5a5f9a with slat lines; pink curtains #f0d5df/#f5c0c8 in some windows. Crisp trim lines
about 3 px at 1080 need `facadeHD` at 96 px/m (pre-fix 48 px/m gave 2-4 px texels at 15-30 m, soft);
72 px/m still halves the blur if house count makes 96 too heavy.

### Roofs
Terracotta #dc8872/#c87563/#ec9c87, L* 64, joints 3.3 px, ΔL* 10, no outline per tile; slate from
above #bdbfc6/#dbe0e9 with darks #9292a4/#705960, L* 74; thatch #d49934/#f0bd59 with #80593d
streaks; snowy sunset #fab8b8, cone roof #2e5ccd. Pre-fix ours ~20 L* too dark with ink outlines on
every tile at 9.4 px, 3x the reference joint. `roofHD` drops the per-tile ink (course shadow carries
the pattern) and the palette lifts toward the reference (e.g. #b5503c to #d27a62, slate #5b6470 to
#8f97a8 in the original recipe).

### Grass, sand, dirt, rocks
Grass hue already matched pre-fix (#70b13b/#67a832, L* 64, C* 66 vs reference #71b038/#7dbf3f,
L* 66, C* 64); the miss was variation — reference is broad (low-frequency variance 5.7-10,
autocorrelation 16-40 px), ours fine and uniform (1.6, 6 px). Shadow grass turns teal #305c54;
details are sparse flowers (white/yellow/orange), dabs and short tuft strokes. Sand/dirt is flat,
very low noise: western sand #b0937f (L* 63), town road #c58b43/#cc9247, castle road #b99260,
golden road #e3b46b/#ce9c5d; ground shadows turn blue-violet #4b3c5a or warm mauve #806154; only
detail is sparse cream pebble dabs. Our flat sand approach was fine, just too dark at golden hour
(#e2c992 rendering L* 36). Rocks use two flat planes — warm lit face, cool shade face, almost no
lines (line fraction 0-0.04): sea cliffs #caae98/#60737c, pillars #ddc0a6/#868784, sunset mountain
#feb682/#a67f99, pebbles #bf9d7f/#745a55. No rock recipe was written; the bridge scene has no rocks.

### Metal and iron
Reference iron is painted like a matcap: blue-grey mids (#8790a6, #586076; riveted hull #596474),
a broad bright band #e8e7df/#e3d5c6 on 25-30% of the area, rivets #2d3442 with #f1ddb2 highlights,
and darks stopping at #282f41, L* 19. Pre-fix our chains rendered #040d16/#050b1b, L* 3-5 — 16 L*
below the reference's darkest iron. Painted highlight bands are what make it read as metal
(`chainHD` face-on/edge-on links with highlight arcs; iron material lifted out of black).

## 3. Water, sky, clouds

**Water.** A flat, saturated vertical gradient: lighter and more cyan toward the horizon, darker and
deeper near the camera, top-to-bottom drop 10-35 L* (teal sea #1194b6 to #035077; azure #81acf1 to
#27a4ff; harbour #1e70bb to #0d4e97; dusk violet-navy #262246 to #040a2d). Marks are sparse and
horizontal on screen (aspect 2-7, angle within ±9°, crest 12-30 px wide, 3-6 tall) and thin out
toward the camera: crest area 1.5-5% far, 0-1.6% mid, 0-0.9% near. Each crest is +8..+13 L* with a
dark trough (-8..-9) right under it; a few long thin glints 1-3 x 30-100 px. No mirrored geometry —
sunset lake is sky colour plus blobs of warm light. Pre-fix ours had no depth gradient, marks 2-10x
too dense near the camera, vertical streaks in side views (aspect 0.7, from long strokes along u
facing the camera), and dull navy golden water (C* 14 vs saturated #4482b3 or #262246). The shipped
fix: a depression-angle gradient in the shader plus two data-texture mark bands (near 8 m tile,
far 40 m; R crest, G trough, B glint, `NoColorSpace`, anisotropy 16), marks as short randomly-turned
arcs so foreshortening makes horizontal dashes from any heading. Golden water is saturated
violet-blue, never #213b4e.

**Sky.** Day reference stops run saturated blue to pale horizon at C* 40-89 (#0a4ce6/#1975fd/#4991fc;
#59abff to #66baff; sometimes a thin haze #d7e0e6 at the horizon); golden turns its hue through
coral, pink and lilac at C* 31-67 (#d27472 to #ffca83; #c18dde to #feb0c6; magenta #312384 to
#ec5080); dusk/night stays saturated (#1849b4 to #1857c8, C* 66-69). Pre-fix ours was half the chroma
(C* 22-29, 5-10 L* paler) because `mix(hor, top, pow(h, 0.55))` with a level 36° vfov camera only
reaches a 52% mix at frame top — the saturated top colour never showed — and golden mixed blue with
orange through grey (C* 16-19). Fix: colour stops by elevation angle, fog colour near the horizon
stop. Current stops are the 5-stop `LOOK` presets in `lights.ts`; the study's original 4-stop values
are in `textures-implementation.md`.

**Clouds.** A chain of round lobes biggest in the middle, cauliflower crown, flat bottom, 100-640 px
wide at 1080, no outline in 9 of 11 (small far crisp clouds sometimes get a -13 L* ink rim). Three
tones: lit crown #f1f6fc-#fbfafd (L* 96-98, warm #faedd7 in haze), mid #dadae9-#e5edf9, lavender-blue
underside #b6c1f2/#c7cedf/#d1d4e1 (L* 79-86) mostly in the bottom third; edge ramp 8-20 px. Sunset
clouds go #f99a84/#ea827c/#cf727c, dusk puffs #daa07e/#9e96ab/#7b88af. Pre-fix ours were one flat
tone (#f0f0f0 = 83% of the cloud) with a 4-5 px edge. `cloudHD` paints the three layers as offset
blurred lobe silhouettes with a soft flat bottom; golden uses its own palette, not a multiply tint
(a tint cannot make the cool belly).

## 4. Texel density

Screen density for our lens is px/m = 1920 / (2 · D · tan(18°)) = **2954 / D** at vfov 36° on
1080x1920, facing the camera; along a grazing surface multiply by sin(grazing angle). From painted
edge ramps, reference textures are magnified 2-6 px per texel and never more. **Target: M ≤ 6 at
the closest lens, M ≤ 3 at working distances**; required texels/m = px/m / M. Recipe densities:
`planksHD` 2048 px / 2 m = 1024/m (M 5.8 at 0.5 m, 2.9 at 1 m; anisotropy 16), `beamHD` 341/m
along, `stoneHD` 512/m on the 2 m tile (256/m on the 4 m quay tile), `grassHD`/`roofHD`
256/m, `cobbleHD` 256/m as written (2048 px in the template now), `facadeHD` 96 px/m capped at 2048 px a side, `chainHD` 512/m, water marks at
constant on-screen size via the two bands, `cloudHD` 1024x512 at about 1 texel per screen px.
Memory as written: `planksHD` 22 MB, each 1024² texture 5.6 MB with mips (about 75 MB for the set),
beam/chain/8 cloud sprites about 25 MB, facades about 4 MB per 10x10 m front. Per-surface
distances and the pre-fix densities are in `textures-measurements.md`.

## 5. Tuning rules and acceptance checks

- Sunlit deck L* 72-80 on screen. At study time the albedo-to-screen transfer was about -8 L* and
  +7 C*, so lighter fills than the neutral-pipeline defaults were needed; that transfer has changed
  with lighting/grade tuning since — keep the on-screen target, re-tune albedos, and raise albedo
  before raising the sun if the deck is short.
- Shade floors: timber L* 27-35, deck shade about L* 45, iron no lower than L* 19. Only ink and gap
  cores may go darker.
- Painted lines 3-5 px at 1080, at most half the ink outline's contrast.
- Screen colours combine albedo, lights and grade: if exposure changes, keep the targets below and
  re-tune. Our study stills were 540p JPEGs, so pre-fix edge numbers carry ~2 px of upscale blur;
  colour numbers are unaffected. The reference has no cobbles or suspension chains — those recipes
  follow its general rules, not a measured counterpart. CPU previews had no mipmaps or lighting;
  re-measure on real renders.

After a render, check (re-run the study's patch/water/sky measurement scripts on new stills):

| Check | Target |
|---|---|
| Deck sunlit board median | L* 72-80, C* 35-55, hue 70-78° |
| Deck gaps | FWHM 3.5-5 px near, ΔL* 40-48, ≤ 5% of pitch |
| Water | gradient ≥ 10 L* drop top to bottom; crest area far 1.5-5%, mid ≤ 1.6%, near ≤ 0.9%; mark aspect 3-6 |
| Sky day / golden | top-of-frame C* ≥ 45; golden C* ≥ 40 on every stop, no grey midband |
| Clouds | 3 tones, underside L* 79-86, lavender hue 250-280°; edge ramp 8-20 px |
| Iron and chains | darkest 10% at L* ≥ 18; bright band present |
| Mortar and tile joints | FWHM ≤ 4 px |

## 6. Priorities (do not regress)

Ranked by visual impact when written; all are implemented, so this is the order to protect:

1. **Sky gradient** — 20-35% of wide frames; saturated elevation stops, golden through coral/lilac.
2. **River water** — 20-40% of river shots; depression gradient, sparse horizontal marks thinning
   toward camera, no vertical streaks, saturated golden.
3. **Deck planks** — boards to L* 72-80, gaps half as wide and twice as dark (~4% of pitch), lit and
   shaded lips, grain never reading as a gap, 1024 texels/m.
4. **Stone** — neutral lighter blocks, mortar a third thinner and much lighter, staggered setts
   instead of polka-dot cobbles.
5. **Iron and timber out of black** — painted highlight bands, nothing below L* 19 but ink/gap cores.

Next: `facadeHD` at 96 px/m (mid-tone glass, white trim, no heavy ink), `roofHD` (no per-tile ink,
lighter palette), `cloudHD` (three tones, lavender underside), `grassHD` (broad patches, sparse
flowers).

## Detail Files

- `textures-measurements.md` (same folder) — full evidence: method and coverage, study-file inventory
  (side-by-sides, atlases, crops, profiles, data JSON, scripts), reference-vs-ours tables for every
  surface including the 11 water regions and sky/cloud tables, texel-density arithmetic, and caveats.
  Open when checking a number, painting a surface this file only summarises, or re-measuring.
- `textures-implementation.md` (same folder) — the original recipe: painter parameter table,
  `world.ts`/`build.ts` wiring and shader code as first written, water/sky colour tables, shot-level
  fill values, CPU-prototype validation, and the superseded 4-stop `SKY` values. Open
  when re-implementing in a fresh project or auditing why a value was chosen; current tuned values
  live in `templates/bridge/`, not there.
