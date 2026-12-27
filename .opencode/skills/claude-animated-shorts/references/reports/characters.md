# Characters: how the reference builds its 2D cast vs. our bridge cast

Private study. Reference frames, crops and side-by-sides stay inside `references/characters/`. Only general construction rules were taken from the reference; none of its characters (chef, cowboy, potato-heads and so on) is copied.

**Short answer:** the user is right about the bodies, but the head diagnosis needs correcting.

- **Heads.** The reference heads are actually *rounder* than ours: slightly wider than tall (H/W 0.93) against our tall ellipses (H/W 1.17). What makes theirs look hand-drawn is that the shape is not a perfect ellipse: a slightly pointed crown and a fuller jaw that narrows toward the chin, about 10% left/right asymmetry and a few degrees of tilt, a plum outline about 3 times thicker on the bottom/shadow side than at the top, eyes and mouth shifted toward the side the character faces, and no blush and no catchlights in the eyes. The fix is *not* "less round"; it is taper plus asymmetry plus tilt.
- **Bodies.** Their adults are about 3.5 head-heights tall: a bean-shaped torso on long legs drawn as single thin ink strokes, with ink-dot hands. Ours are 2.7 head-heights, with limbs about 5 times too thick, skin-coloured ball hands and big oval boots. That reads as "chibi sticker".

The six gaps, in plain words: (1) our adults have kid proportions, legs at 61% and torso at 75% of the reference lengths; (2) limbs, hands and boots are far too thick and big; (3) heads are perfect symmetric ellipses 25% too tall, features dead-centre; (4) the outline is uniform and crushed to pure black on screen instead of plum with ~3:1 thick/thin; (5) eyes are 45% too far apart, every face has blush and catchlights, the default eye is a cute dot instead of lidded deadpan, brows are thin and mouths wide; (6) faces render at luma 0.62–0.81 against the reference 0.93, with no crescent shading on heads and no gradient on torsos. Measured evidence for each number is in `characters-measurements.md`.

Units below: `W` = head width (face fill inside the outline), `HH` = head height, `u` = 1% of `W` (≈2.36 units for adults). Angles are canvas angles: 0 = right, 90° = down. Design space is 600×1000, soles at y=975.

## 1. Builds

`W = 2a` is the head's path width; `HH = 2b`.

| build | used for | head a / b (W × HH) | chin→torso bottom | legs (torso bottom→sole) | total | torso width |
|---|---|---|---|---|---|---|
| **adult** | riflemen, parent, townsfolk | 118 / 111 (236 × 222) | 1.10 HH = 244 | 1.40 HH = 311 | **3.5 HH**; crown at y≈198 | 0.80 W = 189 |
| **stout** | officer | 118 / 111 | 1.15 HH = 255 | 1.32 HH = 293 | 3.47 HH | 0.92 W = 217, rounder belly |
| **kid** | kid | 112 / 108 (224 × 216) | 0.85 HH = 184 | 1.00 HH = 216 | **2.85 HH**; crown at y≈359 | 0.72 W = 161 |

Kid heads are almost adult-sized; only the body is shorter, as in the reference. Use a `build` flag, not the old `head: 1.15` scaling. No neck: the head overlaps the torso top.

## 2. Head contour

Superellipse bean (`blobPts` / `headBlob`) with separate crown/jaw exponents, egg taper (negative = narrower chin), one-side bulge, tilt and soft noise. Base values, plus per-character variation from a seed (`who.i`):

| param | front base | per-character spread | side view | 3/4 view |
|---|---|---|---|---|
| b/a | 0.94 | ±0.04 | 0.94 | 1.02 |
| egg | −0.12 | ±0.03 | −0.10 | 0 |
| nTop (crown; <2 = slightly pointed) | 1.75 | ±0.15 | 1.8 | 2.2 |
| nBot (jaw; >2 = fuller) | 2.30 | ±0.15 | 2.3 | 1.9 |
| asym (one side wider) | +0.08 × facing (random sign when facing = 0) | 0.06–0.10 | **+0.12** (jaw toward the front) | +0.08 |
| rot | ±4° random | — | +3° | ±12° toward the facing side |
| noise | 0.8% radius, harmonics 2–4, seeded phases | — | same | same |

The silhouette bulges on the side the face is turned to (jaw/cheek), and the eyes and mouth shift to that same side (eye pair mean shift +0.08 W in the reference). Smooth curves are fine; only shape variety is needed, not contour wobble for its own sake.

## 3. Outline and line weights

Ink is dark plum, **INK #241726** (reference core #201628–#2f1d28), never crushed to pure black on screen; under orange light it warms. Thickness varies around the shape: thick on the bottom/shadow side, thin at the top.

| line | width | rule |
|---|---|---|
| head and torso outline | **w0 = 5u ≈ 11.8** (5% W) | `w(θ) = w0·(1 + 0.45·cos(θ − θthick))`, giving thin 6.5 and thick 17.1. `θthick = atan2(−sin(light) + 0.8, −cos(light))`, which is 65° for upper-left light (matches the measured 64°) |
| hats and props | 0.85 × w0, uniform with round joins | props outlined at ≈0.6–1.0× weight |
| legs | 5.8u ≈ 13.7, colour `mix(pants, INK, 0.55)` | single stroke, no tube or rim, slight bow, no knees |
| feet | 7.5u ≈ 17.7 thick, 16u ≈ 38 long | short round-capped strokes, outward in front view, forward in side view; no boot ovals |
| arms | 5.2u ≈ 12.3, colour `mix(jacket, INK, 0.5)` | shoulder inside the torso edge, elbow and hand clear outside it; no shoulder or elbow joints drawn |
| hands | ink dot r = 5.5u ≈ 13 | filled ink, no fingers; props are held by the dot |
| brows | tapered 5u inner → 2.5u outer, 17u long | |
| eye lid / dash / arcs | 3.8u | |
| mouth line | 4u | |
| clothing internal lines (belt rims, pockets) | 1.5–1.8u | inner detail generally 0.6–0.9× outline, seams/pockets ≈0.4× |

Minimum width: at texture tier k=0.4, keep every line ≥ 1.5 / k design units (≈4) so lines survive mip-mapping.

## 4. Colour and shading

- Skins (fills): **#ffe2c2, #f5c9a0, #ecd0b6, #c99067** — bright and clean; faces must land at luma ≥0.85 on screen (reference median 0.93). Optional pale "townsfolk white" head #fbf8f4. Full cast palette (uniforms, hats, kid, parent) is in `characters-cast.md`.
- **Head shading:** flat fill, then a soft crescent on the side away from the light — never a hard cel edge. Draw the shape in the shadow colour, then a copy shifted toward the light by 0.30R in the base colour with `blur(0.09R)`, clipped to the shape. Full shadow only in the outer ~30% on the far side, fading by ±75–110°; shadow/lit ≈0.88–0.89. Multipliers: skin `mul(skin, [0.96, 0.86, 0.84])` (warm), white heads `[0.92, 0.90, 0.96]` (lavender). The tint follows the scene light.
- **Torso shading:** much stronger — lit side to shadow side 1.0 → 0.55–0.66 as a smooth gradient. Same method, broader: shift 0.55R, blur 0.18R, SH_CLOTH [0.64, 0.66, 0.74]. Optional rim light: a 2u sliver just inside the shadow-side edge in `mix(jacket, #ffffff, 0.45)` at 55% alpha (seen on about half the reference torsos).
- **Light direction:** `light` = canvas angle the key light comes from, worked out per shot in cast.ts and quantised to 45°; the outline's thick side follows `thickAngle(light)`.
- **Grain:** none measurable in the reference; faces are clean. Default **off**; if wanted, at most 2% multiply noise clipped to the shapes.
- **Material warning:** faces rendered at luma 0.62–0.81 because of `MeshLambert + emissiveIntensity 0.36` in cast.ts. Target ≥0.85 lit and ≈0.75 in shade (e.g. `emissiveIntensity: 0.75` with `color: 0x808080`), letting the painted crescent carry the form. This overlaps the lighting/grade reports; check with them before changing it.
- **Ground shadows:** keep the real 3D cast shadow and add a soft contact blob under the feet, 0.5 W × 0.06 W, alpha 0.3, blurred.

## 5. Face library

Layout: eyes at x = cx + 7u·facing ± 13u (shock: ±12u), y = cy (on the centre line, 0.26 W apart); brows at y = cy − 20u; mouth at x = cx + 8u·facing, y = cy + 20u. Under a brimmed hat the brows drop to −17u, and the face is drawn after the hat so brows can overlap a brim.

Brow numbers are `[inner, outer]` offsets in u; + = down.

| expr | eyes | brows | mouth |
|---|---|---|---|
| neutral | **lidded** half-disc (rx 7u, ry 6u under an 18u lid line) | [0, −1] | dash 11u, tilted 0.8u (smirk) |
| stern | lidded | **[+3, −2]** (V) | frown arc 13×3.5u |
| grin | happy ∩ arcs 16×6u | [−3, −3] | D 24×8u + white teeth band 3u |
| laugh | squeeze > < | [−4, −4] | open D 32×11u + tongue |
| whistle | closed dashes | [−2, −4] | small "o" 7×8u, shifted +4u |
| nervous | small ovals 6×9u | **[−3, +2]** (worried) | wave 18u, amplitude 1.5u; sweat drop |
| shock | **white circles 22u almost touching**, pupils r3u | raised arcs −7u | tall O 18×22u |
| relief | happy ∩ | [−2, +1] | wide smile arc 22×6u |
| relief_open | happy ∩ | [−2, +1] | D 24×8u |
| dazed | spirals r≈8u | [−3, +2] | small wave |
| pained | squeeze (back eye) + lidded (front eye) | [−3, +2] | teeth box 24×8u, 3 dividers |
| smile | dot ovals 7.6×11u | [0, −1] | smirk arc 14×4u |
| smile_closed | happy ∩ | [0, −1] | smile arc 16×4.5u |
| lick | dot ovals, look sideways | [0, −1] | smile + tongue 7×9u at the corner |

Across all expressions: **no blush** (drop CHEEK #f3aa98) and **no catchlights**. The default eye is the lidded deadpan half-disc, not a round dot. Brows are thick, tapered, high, and often asymmetric — optional per-character quirk: the facing-side brow sits 2u higher (skeptical). Mouths are small; grins/opens get a white teeth box with ink dividers. No nose or ears in front view.

## 6. Body construction, front view

- **Torso:** a vertical **bean/capsule**, not a rounded rectangle. Top narrower and hidden under the head, widest at 60–70% of its height, bottom fully round (radius ≈ half the width), same thick-thin outline as the head. Blob: `a = (tw/2)·W/1.06, b = (torsoBot − (chin − 0.25 HH))/2, nTop 2.2, nBot 2.6, egg +0.12, asym 0.04·facing`.
- **Clothing:** at most about 5 elements per torso (buttons ≈0.04–0.06 W dots, pocket, belt, tie, collar, stripes), flat fills with thin inner lines, clipped to the torso so they wrap the bean. Our current level of detail is fine.
- **Hats** sit **low**, covering the top 25–40% of the head; the base edge follows the skull as a shallow "smile" curve (sag ≈0.05 W); they tilt with the head, carry the same outline, and the brim sticks out on the facing side.
- **Poses:** torso lean 3–8° (rotate everything above the hips 3–6°; marchers alternate ±2° with the step), head tilt typically ±5° (3/4 views up to 19°), one arm usually doing something (pointing, holding, raised) while the other hangs, feet turned outward. Bodies are rarely perfectly symmetric — avoid upright mirror symmetry.

Draw order:
1. Legs and feet. Hips at torsoBot − 0.12 HH, x ±15u; feet at x ±22u (A-stance).
2. Both arms and their dot hands. Arms hang **outside** the bean: shoulder at (±0.85·Ta, chin + 0.12 HH), elbow at ±(1.12·Ta + 4u), y + 0.48 HH, hand 3u further out at chin + 1.04 HH. They come out from behind the bean; draw an arm after the torso only when the hand is in front of the body (holding a prop).
3. Torso: shaded fill → clothing clipped to the torso → ink ring.
4. Head: shaded fill → ink ring.
5. Hat.
6. Face, drawn last so brows can overlap a brim.

## 7. Side and 3/4 views

- **Head:** same blob with asym +0.12 and rot +3° (3/4: b/a 1.02, egg 0, asym +0.08, rot ±12° toward the facing side). Features slide 0.1–0.15 W toward the facing side; hair or hats wrap the back of the head.
- **Face (side):** one eye at hx + 27u, y = hy (lidded or dot). Brow tapers from [ex−7u, ey−20u] to [ex+8u, ey−21u]. Mouth is a dash from [hx+26u, hy+21u] to [hx+36u, hy+20u]. Optional nose tick from [hx+44u, hy+4u] to [hx+47u, hy+9u] to [hx+43u, hy+10u] at 3u. **No skin bump nose and no ear.**
- **Torso:** narrower bean, a = 0.31 W (≈0.6 W wide), egg +0.10, asym +0.06 (belly forward), lean +4° when marching.
- **Legs:** thigh = shin = 0.72 HH (160), stroke 5.8u; far leg `mix(pants, INK, 0.75)`, near leg 0.55, far leg darker. Feet are 16u strokes pointing forward. The existing march kinematics stay; only lengths and widths change.
- **Arm:** one 5.2u stroke of length 0.95 HH, swinging ±30°, ending in a dot hand.
- **Shako (side):** trapezoid with the peak as a forward wedge (16u long) and the tuft at the front-top.

## 8. Priority order

Ranked by visual impact:

1. **Body build and limbs** — adults to 3.5 HH (head 1 : torso 1.1 : legs 1.4), kid to 2.85 HH; legs 0.058 W strokes, arms 0.052 W, hands 0.055 W ink dots, feet short 0.16 W strokes, bean torso. Biggest silhouette change; this is the "poor body structure" complaint.
2. **Head contour** — superellipse bean, H/W 0.94, egg −0.12, crown n 1.75 / jaw n 2.3, 8% bulge to the facing side, tilt ±4°, per-character seed variation, 0.8% soft noise.
3. **Thick-thin plum outline** — INK #241726, w0 = 5% W, thickness `1 + 0.45·cos(θ − θthick)`, thick side away from the light and toward the ground; inner details 0.4–0.9×; lift on-screen ink from #0a0014 toward #2a1b28.
4. **Face library** — eyes 0.26 W apart on the centre line, lidded deadpan default, shock eyes 0.22 W almost touching, no blush or catchlights, thicker tapered brows at −0.20 W, small mouths at +0.20 W, features slid 0.07–0.08 W toward the facing side.
5. **Value and shading** — faces render light (luma ≥0.85 against 0.62 now; cast.ts material, coordinate with lighting/grade), soft crescent on heads (×0.89, lavender or warm tint), broad torso gradient (→ ×0.6) with optional shadow-edge rim, grain off or ≤2%.

## Detail Files

- `characters-measurements.md` (same folder) — the measured evidence behind every spec number: study coverage and units, head-contour/outline/colour/feature/body tables for reference vs. our old cast, per-figure body measurements, and provenance. Open when checking a number, questioning a rule, or re-measuring.
- `characters-cast.md` (same folder) — full colour palette and per-character fitting for riflemen, officer, kid (including the `swingKid` seat offset), parent and townsfolk: hats, belts, sash, rifle, cap, hair, top hat, bonnet, dress. Open when drawing or revising a named cast member.
- `characters-implementation.md` (same folder) — TypeScript implementation recipe for `toon.ts`/`cast.ts` (blob contour, Pen shading/ring/band methods, `faceV2`, `bodyFrontV2`, `hatV2`, `light2D`, file-by-file change map) and the study's file inventory (crops, data, scripts). Open when implementing the spec in code.
