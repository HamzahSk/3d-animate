# Lighting measurements (detail)

Full measured tables behind `lighting.md`: method, per-frame key directions, same-surface shadow
pairs, penumbra/contact measurements, head statistics, glows, grade numbers, comparison crops and
the study file list. Open this when a number in `lighting.md` needs its evidence, when re-running
the measurement scripts, or when checking a new light (night, interior) against the reference.

Provenance: 67 reference study frames (20 videos, 720x1280, captions masked), 539 frames taken
every 2 s for the grade stats, and 36 of our pre-fix stills (540x960, scaled to 720-wide
equivalents where pixel widths are quoted). Scripts, CSVs and crops are recorded under
`references/lighting/`. Every "ours" number below is the pre-fix baseline the recipe was built
against, not the current template render. Section numbers match the original report, so
cross-references from other reports still land.

## 1. Method (short)

- **Same-surface pairs.**
  - Lit and shade patches are taken on one material: hand boxes (M, P rows) or an Otsu 2-cluster split of log-luminance inside a region (R, Q rows).
  - Values are averaged in linear light. Ratios are per channel, linear.
  - Scripts: `scripts/run_pairs.py`, `scripts/run_auto.py`. Checks: `crops/pairs_check.jpg`, `crops/pairs_auto_check.jpg`.
- **Edges.**
  - A logistic fit (soft-L1) across a shadow edge; 10-90 % width = 4.394·σ.
  - Script: `scripts/edges.py`, plus the extra fits in section 4. Check: `crops/edges_check.jpg`.
- **Heads.**
  - Pale round blobs inside a dark ring (`scripts/heads.py`, `scripts/heads_ours.py`).
  - 30 reference heads were checked by eye; the false hits (hats, sails, snow, paper) were dropped.
  - A plane fit of linear luminance gives grad_lr and grad_tb: the change across the head in fractions of its mean.
  - Checks: `crops/heads_check_0.jpg`, `crops/heads_ours_check.jpg`.
- **Glows.** Radial median profile around each source (`scripts/glows.py`, `crops/glows_check.jpg`).
- **Grade.** Lab percentiles, plus the hue and chroma of the dark, mid and bright bands (`scripts/grade.py`).
- **Contact / AO.** Profiles from inside an object out across its base (`scripts/contact.py`).
- **Our sun vs camera.** Each camera key in `story.ts` is parsed against `LIGHTS` (`sun_vs_cam.txt`).
- **Model.** `scripts/model.py`: three r175 Lambert + hemisphere + directional, then PBR-Neutral tone map, then sRGB.
  - It reproduces our measured shadows: slab predicted #687175 vs measured #616868; rail-post deck #52391f vs #5a3b12.
  - It was then used to solve the recipe values.

## 2. Key light: direction and elevation

Estimates read from cast-shadow direction and length and from the lit and dark sides. Az is measured from the view
axis: 0° = sun straight ahead (backlight), 90° = side, 180° = behind the camera. All values are approximate (±15°).

| Frame | Scene | Key (screen) | az | el | Evidence | Shade colour / local lights / haze / spec / rim |
|---|---|---|---|---|---|---|
| d01 | ship deck | right-back | ~60 | ~45 | rail-post shadows fall lower-left | warm wood shade (R02 Y .37); pale blue-grey island haze; big soft highlight on copper pot; no rim |
| d02 | chef on deck | left | ~100 L | ~40 | mast lit left, dark right (M06 Y **.07**, deep form shadow) | – |
| d03 | deck wide | upper-right-back | ~50 | ~50 | sun patches through rigging, crisp 7-12 px | dark warm shade (R01 Y .28); navy sky top |
| d04 | race track | right, slightly back | ~70 | ~40 | horse shadow to lower-left | – |
| d05 | town from above | top | – | ~65 | very short shadows | strong blue haze on hills #94cefe |
| d07 | plaza | front-top, soft | ~150 | ~55 | large soft off-screen shadow | blue-grey stone shade |
| d08 | grass + crowd | soft front | ~160 | ~60 | almost no cast shadows | – |
| d09 | western street | right | ~95 | ~60 | left-hand facades lit; small blob under figure | pale horizon #b5d9fb; DOF |
| d10 | cowboy close | right-front | ~120 | ~55 | facades lit from the right | – |
| d12 | deck + cannon | right-back | ~60 | ~50 | carriage shadow lower-left | warm shade (R03 Y .49); lavender cliffs #a7a3af; cannon highlight |
| d13 | deck characters | right | ~70 | ~55 | blob offset left of the feet | warm (R04 Y .52) |
| d14 | chest | right | ~70 | ~50 | chest shadow to the left | warm (R05 Y .49) |
| d15 | market knight | front-top, soft | ~160 | ~60 | canopy shadow only | armour highlights |
| d16 | field king | flat | – | – | almost none | pale horizon #e5e7f2 |
| d17 | steel grating | front-top | ~150 | ~60 | soft shadows behind figures | bluish shade on grey metal (M02 B .81) |
| d18 | house door | front | ~170 | ~50 | evenly lit facade | – |
| d19 | castle gate | front-top | ~160 | ~60 | even facade | small wall torches |
| d20 | fort grass | high | – | ~65 | round blob under soldier | green shade (R06 Y .65); black ball highlight |
| s01 | western riders | **ahead, in frame** | ~5 | ~8 | long shadows toward camera | violet (M01 B x2.95); dust haze; bloom, no rim lines |
| s02 | western street | ahead | ~10 | ~8 | long shadows toward camera | violet (R07 B x3.0); orange haze |
| s03 | fallen | ahead-right | ~20 | ~10 | long shadows | violet (R08 B x2.8) |
| s04 | two characters | ahead | ~10 | ~10 | long figure shadows on sand | violet (R09 B x1.35); blue-violet blurred facade |
| s05 | hill | ahead-left (behind castle) | ~20 | ~15 | backlit jar, lavender shade side | fire + lantern; pink haze #db9594 |
| s06 | palace | left, at frame edge | ~40 | ~15 | backlit | lantern; peach haze #d1a57c |
| s07 | deck | behind characters | ~10 | ~10 | characters flat-lit, glowing fuse | purple sky |
| s09 | road | **ahead, at horizon** | 0 | ~3 | long shadows toward camera | sun glow core 90 px, r50 188 px |
| s11 | interior window | ahead (window behind figure) | ~10 | low | figure shadow on floor toward camera | warm-neutral (M05 Y .51) |
| s13 | dawn street | ahead (sun top, ring halo) | ~10 | ~25 | shadow toward camera | heavy orange haze |
| s15 | field haze | front-ish, soft | – | ~30 | crate shadow (DOF-soft) | brown-violet (R10 B .66) |
| n02 | night town | blue ambient | – | – | – | warm windows, street lamps (G01/G02) |
| n04 | night western | warm lamp right | – | – | boot shadow purple | shade (R11) (.47, .51, **.91**) |
| n06 | lanterns on snow | warm lanterns + door | – | – | – | glow G04 |
| n07 | moonlit field | moon top-left | – | – | – | violet ambient, moon glow G05 |
| n08 | castle wall | moon top + torch | – | – | – | head tinted lavender #b1ace7 |
| n09 | blacksmith | foggy moon behind | – | – | – | violet fog #877aea, warm windows |
| i02 | room | sun shaft from window left | – | – | dusty, soft (E09 48 px) | shade (M03) orange-warmer than the pale shaft |
| i08 | moonlit room | window | – | – | **window light pattern crosses the face** | characters receive light patterns |
| i10 | office | sun patch on wall | – | – | yellow patch on green wall (M04 B **x4.85**) | light patch = colour replacement |
| i11 | wall sconce | warm lamp top-left | – | – | – | glow G10 |
| i15/i16 | bare bulb | overhead | – | – | pool of light | glow G11/G12 |

**Ours (pre-fix).** `LIGHTS.day.sun` was (−0.45, 0.8, −0.4) at el 53°. Against our cameras (`sun_vs_cam.txt`):

| Class | Our camera keys (41) |
|---|---|
| Front, sun behind camera (>115°) | **29** (shots 1-3, 5-8, 10, 14, 15) |
| Side (87-115°) | 9 |
| Back (<60°) | 3 (shot 4 only) |
| Golden keys (shots 11-13) | 114-156° (none backlit) |

The sun is on screen right in 38 of the 41 keys (the exceptions are the three golden keys of shots 11-12).

## 3. Shadow colour on the same surface

Ratios are shade/lit per channel, in linear light.

| ID | Frame | Surface | Lit | Shade | R | G | B | Y | Hue lit → shade | Sat lit → shade |
|---|---|---|---|---|---|---|---|---|---|---|
| R02 | d01 | deck, rail shadow (day) | #e8b471 | #9f6f39 | .43 | .34 | .25 | .37 | 34 → 31 | .51 → .64 |
| R03 | d12 | deck, carriage shadow | #c08e5d | #936240 | .55 | .46 | .47 | .49 | 30 → 25 | .52 → .56 |
| R04 | d13 | deck, blob under character | #cb9563 | #9c6c46 | .56 | .50 | .48 | .52 | 29 → 27 | .51 → .55 |
| R05 | d14 | deck, chest shadow | #d19c65 | #9f6d48 | .54 | .46 | .50 | .49 | 31 → 26 | .52 → .54 |
| R01 | d03 | deck under sails (deep) | #d6933d | #785221 | .28 | .29 | .32 | .28 | 34 → 34 | .71 → .72 |
| R06 | d20 | grass, soldier blob | #6ca937 | #518c27 | .55 | .66 | .53 | .65 | 92 → 95 | .67 → .72 |
| M02 | d17 | steel grating | #444a54 | #32384c | .56 | .58 | .81 | .60 | 217 → 226 | .19 → .34 |
| M06 | d02 | mast, lit vs turned-away side (form) | #de9c41 | #3e2b1d | .07 | .07 | .24 | .07 | 35 → 25 | .71 → .53 |
| M01 | s01 | sand, long shadow (sunset) | #db9044 | #5b5173 | .15 | .30 | **2.95** | .27 | 30 → 258 | .69 → .29 |
| R07 | s02 | sand, long shadow | #da9043 | #524e73 | .12 | .27 | **3.04** | .24 | 30 → 247 | .69 → .32 |
| R08 | s03 | sand, long shadow | #df9545 | #524e72 | .11 | .25 | **2.82** | .22 | 31 → 246 | .69 → .32 |
| R09 | s04 | sand, figures' shadow | #bc7d52 | #38325f | .08 | .16 | **1.35** | .15 | 25 → 248 | .56 → .47 |
| R10 | s15 | dirt path, crate (hazy) | #bd874a | #6e4e3c | .31 | .32 | .66 | .32 | 32 → 22 | .61 → .46 |
| M05 | s11 | cream floor, figure (sunset interior) | #dfc5a8 | #ab8e81 | .55 | .49 | .56 | .51 | 31 → 20 | .25 → .25 |
| M03 | i02 | floor, sun shaft vs room | #fdf6cc | #cda479 | .62 | .40 | .32 | .45 | 52 → 30 | .19 → .41 |
| M04 | i10 | green wall, sun patch vs wall | #d6c33b | #76b27f | .27 | .82 | **4.85** | .69 | 53 → 129 | .73 → .34 |
| R11 | n04 | night sand under warm lamp | #a77065 | #765161 | .47 | .51 | .91 | .51 | 9 → 334 | .39 → .31 |
| **Q01** | **b_1900** | **our deck, rail posts (day)** | #a67041 | #5a3b12 | .27 | .27 | .11 | .27 | 28 → 34 | .61 → .80 |
| **Q02** | **b_100** | **our deck, soldier band (day)** | #b37736 | #794913 | .42 | .36 | .18 | .38 | 31 → 32 | .70 → .84 |
| **P01** | **b_1810** | **our paving, sign shadow (day)** | #ccc0a9 | #616868 | .20 | .26 | .35 | .25 | 40 → 176 | .17 → .07 |
| **P02** | **b_2010** | **our river, bridge shadow** | #3f7db7 | #0f4b87 | .09 | .34 | .51 | .36 | 209 → 210 | .65 → .89 |

**Why the pre-fix render looked like this** (model check).
- Its shade was hemisphere + fill only: physically (0.28, 0.36, 0.50) of the lit value.
- The PBR-Neutral toe then subtracts `x − 6.25x²` from every channel whose minimum is below 0.08. That crushes the small blue channel of warm shadows (deck B ratio .11-.18) and greys out the stone.
- In golden, the 14.5° sun added little to horizontal ground, so the ground was shade-level everywhere.

**Rule taken from the reference.**
- **Day.** Shadow = about 0.5 × lit, keeping the surface's own hue with a little more saturation (warm on wood, green on grass, bluish only on grey metal).
- **Sunset.** Shadow = a violet-blue replacement colour (blue up to 3x the lit blue).
- **Interiors.** Light patches are colour replacements too (yellow patch on a green wall).
- Ratios like these need a shader that mixes a lit colour and a shadow colour. Light intensities alone cannot produce them.

## 4. Shadow edges, contact and AO

**Penumbra, 10-90 % width in px @720.**

| ID | Frame | Edge | Width | In focus? |
|---|---|---|---|---|
| new | d03 | sun patch through rigging, top / right edge | **7.1 / 12.5** | yes |
| E05 | d13 | blob under character | **9.2** | yes |
| E06 / new | d20 | soldier blob (side / lower edge) | **11.5 / 2.8** | yes |
| new | d14 | chest shadow, side edge | **5.0** | yes |
| E01-E03 | s01-s03 | long sunset shadows, near the bottom of frame | 15.8 / 20.2 / 57.4 | no, foreground DOF |
| E10 | s15 | crate shadow, foreground | 39.0 | no, DOF |
| E11 | s11 | figure shadow on floor strip | 69.2 | no, DOF |
| E12 | s04 | figures' shadow on sand | 123.8 | no, DOF |
| E09 | i02 | sun-shaft edge (dusty air) | 48.1 | volumetric |
| O01 | ours b_1900 | rail-post shadow on deck | **10.0** | – |
| O02 | ours b_1810 | sign shadow on paving | **2.9** | – |

Excluded: E04 (box inside the patch), E07, E08, O03, O04 (fit failed: plank lines, water).

**Result.**
- In-focus reference shadows are crisp, at 0.4-1.7 % of frame width. That was our range too.
- The very soft shadows in the reference all sit in DOF-blurred foreground.
- So keep a crisp shadow map. The softness comes from depth.md's lens blur, not from a big light.

**Contact darkening / AO** (`contact.csv`; distances in px @720 after the ink line).

| ID | Frame | Contact | Darkening next to base | Back to 90 % at |
|---|---|---|---|---|
| C01 | i01 | bowl on counter | **25 %** | 8 px |
| – | d11 | boardwalk front → sand | black gap under boards, then a soft ramp | 11 px |
| C03 | d14 | chest base on deck | ink line only | 3 px |
| C04 | d16 | box base on ground | none | 2 px |
| – | d12 | bucket base on deck | none (plateau right after the ink) | 0 |
| C02 | i12 | under counter-top lip | none (face slightly brighter) | 1 px |
| – | i10 | wall toward floor | 15 % gradient over 110 px (lighting, not AO) | – |

**Result.**
- The reference has no screen-space-AO look. Contact is the ink line plus cast or blob shadows.
- Only small props get a short 8-11 px ramp, and that is their cast shadow.
- Our pre-fix stills had no AO either. Do not add SSAO.

**Character ground shadows** (`crops/sbs_contact.jpg`).

| | Reference | Ours (pre-fix) |
|---|---|---|
| Day | Soft elliptical **blob** offset away from the sun (d13, d20, d09). Y ratio .52-.74 (R04 .52, R06 .65, E05 .63, E06 .74). Edge 3-12 px | Full card silhouettes with rifles and legs. Hard, 3-10 px |
| Sunset | Long soft figure silhouettes (s04, s11), DOF-softened | Same hard silhouettes |
| Interiors | Often no shadow at all (i14 forge, d17 grating) | – |

## 5. Characters (flat cards) under scene light

**Heads, valid set** (`heads_auto.csv`).

| Set | n | V median [range] | Sat median [range] | \|grad_lr\| median [range] | grad_tb | Rim |
|---|---|---|---|---|---|---|
| ref day | 10 | **.97** [.95-1.0] | .03 [.01-.09] | .114 [.05-.20] | −.12 (top brighter) | 1.02 |
| ref sunset | 2 | .99 | .23 [.18-.28] | .168 | −.06 | 1.03 |
| ref night | 6 | .98 [.88-.99] | .21 [.02-.26] | .119 [.03-.36] | −.13 | 1.04 |
| ref interior | 12 | .97 [.86-1.0] | .14 [.01-.29] | .174 [.005-.36] | −.11 | 1.03 |
| **ref all** | 30 | **.97 [.86-1.0]** | .08 | **.142** | **−.109** | 1.03 (no rim) |
| ours lit | 11 | .90 [.84-.92] | .31 | .011 | +.015 | 1.02 |
| ours shade | 8 | **.69** [.65-.70] | .24 | .018 | −.002 | 1.03 |
| ours golden | 2 | **.64-.74** | **.61-.62** | – | – | – |

**Measured head colours** (white albedo, so they read as the light colour).
- Day: #f8f1ef, #f7f1f0.
- Sunset: #fddeb6, #fde7d0.
- Warm lamp: #fcdfbd, #fbdeb5.
- Moonlight: #b1ace7, #edd9f7.
- Window light: #d9b5e7. In i08 a bright window stripe crosses the face.

**What the reference does with the cards.**
- Heads stay bright (never below V .86).
- They take the scene light colour as a tint.
- They have a soft side gradient toward the key (~14 % across the head) and a slightly brighter top.
- They receive shadows and light patterns (i08, i09) but only dim a little.
- There is no rim line.
- characters.md adds a soft crescent on the shadow side (0.88-0.89x, lavender ×(0.92, 0.90, 0.96)) and a stronger torso gradient (1.0 → 0.55-0.66).

**Ours (pre-fix).**
- Flat. The pasted-on look came from emissive 0.36.
- Grey in shade (#ae9786).
- Over-orange and dark in golden (#bd7c48, #a46d41).

## 6. Local lights, glow, specular, rim, haze

**Glows** (`glows.csv`; px @720 from the brightest point; r50/r10 = where the glow excess falls to 50/10 %).

| Source | Core | r50 | r10 | Core / glow colour |
|---|---|---|---|---|
| street lamps n02 | 4-8 | 12 | 18-42 | #ffeac8 / #e1baac |
| lit window n05 | 8 | 34 | 114 | #f2d7a4 / #e9bf8a |
| paper lantern n06 | 24 | 42 | 46 | #fac777 / #efb56a |
| moon n07 / n08 / n09 (fog) | 20 / 10 / 14 | 30 / 38 / 32 | 64 / 108 / 144 | #e6eef7 / #bdd4f7 |
| wall lamp n12 | 2 | 4 | 24 | #f8d5c8 |
| ship lantern i01 | 28 | 34 | – | #f4e8d8 / #e8cda3 |
| sconce i11 | 32 | 68 | 204 | #f5efe9 / #e7c8a4 |
| bare bulbs i15 / i16 | 10 / 30 | 18 / 34 | 66 / 78 | #e0d4c5 |
| setting sun s09 | 90 | **188** | – | #e6cfc3 / #e5c195 |
| low sun s13 | 58 | 94 | 164 | #fceecf / #fbddae |
| candle i07 | 6 | 42 | 174 | #fef7f0 / #e8b57e |

Our film needs only the golden sun. Its glow should be r50 ≈ 13-26 % of frame width at the frame edge (see depth.md 6.4 for the bloom settings).

**Other observations.**
- **Specular.** Only metal props have it, as one soft broad highlight. Wood, ground and characters have none.
- **Rim / back light.** None on heads (rim 1.02-1.04 in both). Sunset backlight shows as bloom and haze around silhouettes, not as rim lines.
- **Haze.**
  - Day distance is blue: hills #94cefe, cliffs lavender #a7a3af.
  - Sunset distance is pink and peach: castle #db9594, palace #d1a57c.
  - Night fog is violet #877aea.
  - Exact sky and fog numbers are in depth.md 2.2/6.5; my in-frame top-of-sky samples agree with them (`sky.txt`).

## 7. Grade numbers that come from the lighting (`grade_*.csv`)

| Set | n | L* p2 | L* p50 | L* p98 | Vivid (C*>40) | Dark band hue / C | Bright band hue / C | split_b (warm brights − darks) |
|---|---|---|---|---|---|---|---|---|
| ref day | 20 | 15.5 | 63.7 | 95.3 | .28 | 39° / 12.4 | 79° / 6.7 | −0.2 |
| ref sunset | 15 | 15.7 | 59.2 | 92.1 | .28 | 8° / 15.4 (magenta-red) | 60° / 37.0 | **+26** |
| ref night | 14 | 8.3 | 32.2 | 83.8 | .45 | 300° / 33.3 (violet) | 320° / 20.5 | +17 |
| ref interior | 18 | 6.1 | 33.5 | 91.6 | .20 | 330° / 15.4 | 53° / 19.1 | +22 |
| ref all 539 | 539 | 10.2 | 48.7 | 92.2 | .23 | 340° / 15.1 | 44° / 10.0 | +11 |
| **ours day** | 28 | **1.2** | 48.6 | **79.6** | **.05** | 2° / **4.1** | 268° / 2.8 | 0.7 |
| **ours golden** | 9 | 3.2 | 37.1 | 73.2 | .24 | **57°** / 12.7 (orange) | 46° / 21.2 | **4.2** |

The two-tone shadow colours in `lighting.md` fix the dark-band hue and chroma (warm by day, violet at sunset). Exposure and highlights belong to the grade report.

## 8. Comparison crops

Each sheet has the reference on the left, a magenta bar, then our pre-fix still.

| File | What it compares |
|---|---|
| `lighting/crops/sbs_day_deck.jpg` | Deck shadows: soft, warm, light vs dark, hard stripes |
| `lighting/crops/sbs_golden.jpg` | Sunset s02/s04/s09 vs our golden b_1500/c_1340/b_1680 (sun ahead + violet shadows vs dim front-lit orange) |
| `lighting/crops/sbs_heads.jpg` | Reference heads in day / sunset / moon / lamp / window light vs ours (day, shade, golden) |
| `lighting/crops/sbs_contact.jpg` | Character contact blobs vs our hard silhouettes |
| `lighting/crops/sbs_sky.jpg` | Sky |
| `pairs_check.jpg`, `pairs_auto_check.jpg`, `edges_check.jpg`, `heads_check_0.jpg`, `heads_ours_check.jpg`, `glows_check.jpg` | Measurement checks (boxes and lines drawn) |
| `lighting/view/dir/s00-s11.jpg` | All 67 study frames (direction table source) |
| `lighting/view/dir/ours0-2.jpg` | Our stills |

## 11. Files

| Path | What |
|---|---|
| `lighting/scripts/` | `lib.py`, `frames.py` (67 study frames), `run_pairs.py`, `run_auto.py`, `edges.py`, `contact.py`, `heads.py`, `heads_ours.py`, `glows.py`, `grade.py`, `sbs.py`, `model.py` (render-path model + solvers), `zooms.py`, `gridview.py` |
| `lighting/` (data) | `pairs.csv`, `pairs_auto.csv`, `edges.csv`, `contact.csv`, `heads_auto.csv`, `heads_ours.csv`, `glows.csv`, `grade_ref_study.csv`, `grade_ref_all.csv`, `grade_ours.csv`, `sky.txt`, `sun_vs_cam.txt` |
| `lighting/crops/` | `sbs_*.jpg` side-by-sides and `*_check.jpg` measurement overlays |
