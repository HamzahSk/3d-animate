# Characters: cast palette and per-character fitting

Detail file for `characters.md`. Open when drawing or revising a named member of the bridge cast (riflemen, officer, kid, parent, townsfolk) or when exact costume colours are needed. General proportions, head, face, body and shading rules live in `characters.md`. Design space is 600x1000, soles at y=975; `u` = 1% of head width `W`, `HH` = head height.

## Colours

| role | hex | note |
|---|---|---|
| INK | **#241726** | replaces #221f2e; reference core is #201628–#2f1d28 |
| skins (fills) | **#ffe2c2, #f5c9a0, #ecd0b6, #c99067** | brighter and cleaner than now; must land at luma ≥0.85 on screen |
| skin shadow | `mul(skin, [0.96, 0.86, 0.84])`, e.g. #ffe2c2 → #f5c2a3 | soft crescent only |
| optional pale "townsfolk white" head | #fbf8f4 / shadow `mul(…, [0.92, 0.90, 0.96])` = #e7dfea | lavender |
| rifle-green coatee | **#357650** | lifted from #2f6a43 so it still reads after the render; shadow `mul(…, SH_CLOTH)` = #234e3b |
| cross belts | **#f1efe6**, rim INK 1.8u | white belts as briefed |
| rifleman buttons | #d9dde0 (pewter) | officer: #e8c45a (brass) |
| trousers / leg strokes | #3d4440 → stroke #2f2b32 | — |
| boots / feet | INK | kid: #f4f1ea with ink rim |
| shako | body **#3a3d47**, shadow #24262d, peak #16171b, badge #c9ccd2, tuft #2b7a4b; officer band #e8c45a | lighter than black so the plum outline reads |
| officer sash | #c0353a | moustache #4a3020 |
| kid | jacket #f08a2c, pants #3b5b9a, cap #e2453c (brim ×0.8) | — |
| parent | coat #7b5ac9, hair #5a3b2a, shoes #5a3b2a | — |
| mouth / tongue / sclera / sweat | #5a1e28 / #e86e78 / #ffffff / #9fd4ff | keep |
| CHEEK #f3aa98 | **drop** | the reference has no blush |

## Fitting the cast into the rules

**Riflemen (1831):**
- Adult build. Coatee bean #357650 with white cross belts:
  - two 5.5u bands from the shoulder top (±0.75·Ta at chin − 0.05 HH) to the opposite hip (±0.8·Ta at torsoBot − 0.1 HH),
  - clipped to the torso, so they wrap the bean;
  - a small 7u pewter plate where they cross is optional.
- 4 pewter buttons r 2.2u, spaced 0.2 HH, shifted 2u toward the facing side.
- Legs are dark trouser strokes; feet are ink strokes.
- **Shako:**
  - base sits **0.25 HH below the crown**, half-width 46u, base edge sags 3u (follows the skull);
  - bell top half-width 52u, height 0.56 HH (≈124);
  - black-felt fill #3a3d47 with a crescent shadow; peak is a half-ellipse 34u × 0.045 HH, #16171b;
  - badge is a 6u bugle ring #c9ccd2; green tuft r 7u on top;
  - tilts with the head ±2° extra.
  - Under any brimmed hat the brows drop to −17u, matching the reference (police cap 10_018: brows at −0.15 W). The face is drawn after the hat.
- **Rifle:** wood band 5u (#7a4b2a, rim 1.5u) from (300+30u, torsoBot − 0.05 HH) up past the crown by 0.35 HH. Steel band 2.4u (#8d949c) over the top 40%. The front dot-hand sits on the stock at 45% of its height.
- Moustache variants (skins 1 and 3): two tapered commas 9u long each, 4u→1.5u, #4a3426 / #2a201a, total width ≈0.36 W. The current ones are 0.53 W.

**Officer:**
- Stout build, same face rules.
- `shako_tall`: height 0.66 HH, gold band 0.06 HH at 0.07 HH below the top, brass badge.
- Crimson sash: a 0.13 HH band at torsoBot − 0.32 HH, clipped to the bean, with the knot hanging on the facing side.
- Sword: a 3u silver band (rim 1.2u) from the back hip, angled 25°.
- Handlebar moustache: two tapers of 10u each, 5u→1.5u, #4a3020.
- Stern default: lidded eyes with a V brow.

**Kid:**
- Kid build (2.85 HH). Orange bean torso 0.72 W, blue trouser strokes, white shoe strokes (with a 1.5u ink rim).
- **Cap:**
  - dome = the head's own crown above 0.30 HH, pushed out by 3%, in #e2453c;
  - front peak is a half-ellipse 32u × 0.06 HH, ×0.8 shade, shifted 4u toward the facing side;
  - a side wedge brim covered one eye in the preview, so it was dropped.
- `swingKid` currently translates by design (360, 715). With the new build the hip is at y ≈ 975 − 1.0·216 − 0.12·216 ≈ 733, so update the seat offset to `rope + 20 − 733·0.92`.

**Parent:**
- Adult build, purple coat bean, brown shoes.
- Hair: the head's crown above 0.42 HH pushed out by 3%, #5a3b2a, with 3 scallops on the lower edge and 1–2 ink strands at 1.2u. The part sits on the facing side.

**Townsfolk:**
- Adult build. Skins from the SKINS list in `characters.md` §4.
- **Top hat:** base 0.31 W half-width, seated 0.22 HH below the crown; 0.8 HH tall with a slight flare; brim ellipse 0.45 W × 0.05 HH; band = coat ×0.9.
- **Bonnet:** a blob 1.15× the head drawn behind it, a 7u brim band arc over the forehead, and a 2u ribbon under the chin.
- **Dress:** a bell bean (`egg +0.35`, nBot 3) from chin − 0.2 HH down to 0.35 HH above the soles, with two short ink ankle strokes below.
