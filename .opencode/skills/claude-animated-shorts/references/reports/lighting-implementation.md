# Lighting implementation recipe as originally specified (detail)

The full section 9-10 recipe from the original `lighting.md`: the `lights.ts` preset table,
`shade.ts` two-tone and card shaders, `build.ts` / `world.ts` / `cast.ts` wiring, shadow-map
settings, the no-SSAO rationale with fallback parameters, the calibration loop and the ranked
top 5. Open this when re-implementing the lighting in a fresh project or auditing why a value
was chosen.

Status: this recipe has been implemented in `templates/bridge/` (`lights.ts`, `shade.ts`,
`cardshade.ts`, `build.ts`, `world.ts`, `cast.ts`) and its values have since been tuned on
renders — for example golden is now az 6 / el 7, day shade is `[0.3, 0.29, 0.36]` with a lift,
and `shade.ts` gained `uBounce`, `uSat`, a per-material lift factor and tone-map inversion
(`untone`), card shading moved to `cardshade.ts` with partial-strength tint and an inner warm
rim at golden, contact blobs became a tight pool plus a day tail in `cast.ts`,
`alphaToCoverage` was turned off, the river got its own `sunVis` shader, and the golden shadow
frustum floor is now 30, not 16. The template files are the source of truth for current values
and wiring; the code below is the original starting point the calibration loop in 9.8 was meant
to tune, kept so the design intent and predicted colours are not lost. Section numbers match the
original report, which template comments cite (for example `lighting.md 9.2`). Do not paste
these presets or this wiring over the tuned template code.

## 9. Recipe for our stack (three 0.175, postprocessing 6.37.2)

The idea:
- Every world material (Lambert from `lam()` / `toLambert()`) gets a stylised **two-tone** shading: `albedo × mix(shadeCol, litCol, sunTerm)`.
  - `sunTerm` = the real shadow-map visibility × a soft N·L terminator.
  - The shadow colour is chosen per preset from the measured ratios.
- The character cards get their own light-colour tint with a bright floor and a side gradient. No emissive.
- The sun is placed **relative to each shot's camera** and frozen for the whole shot.

Shadow-map visibility is captured inside three's own light loop, so nothing is computed twice.

### 9.1 `lights.ts`: full replacement

The sky and fog fields are depth.md's values, so both recipes merge into one table.

```ts
// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export const LIGHTS: Record<"day" | "golden", LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.54, 1.47, 1.35], shade: [0.80, 0.71, 0.83], lift: [0, 0, 0], lambert: 0.35, sideK: 0.82, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#4284d3", hor: "#c9cdee", skyCurve: [0.0, 0.5, 0.6], fog: "#b0c0e8", fogNear: 25, fogFar: 420, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.3, sky: "#dcecff", ground: "#b49a78", hemiI: 0.9,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 15, el: 9,
    lit: [1.42, 0.79, 0.48], shade: [0.176, 0.206, 0.72], lift: [0.035, 0.03, 0.075], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#443876", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#f4c68c", fogNear: 20, fogFar: 360, sunDisc: "#ffd9a0",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#b9a4e0", ground: "#7a5a6a", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
};
```

Predicted results (`scripts/model.py`, section 5 of its output; up-facing ground; then the camera-facing wall). These
include the Neutral tone map:

| Material | Day lit | Day shade | Day Y ratio | Golden lit | Golden shade | Golden Y ratio |
|---|---|---|---|---|---|---|
| wood (deck) | #db9349 | #a76832 | .50 (ref #c08e5d/#936240) | #bd6010 | #45232e | .14 |
| sand | #f2d291 | #c7a57b | .60 | **#dc9244** | **#565072** | .25 (ref #db9044 / #5b5173) |
| stone / paving | #efdfbf | #bfaba3 | .57 | #d49864 | #515598 | .28 |
| grass | #82c44f | #5d8f37 | .50 (ref #6ca937/#518c27) | #708213 | #14483a | .26 |
| brick wall in shade | – | #973114 | – | – | #450620 + lift → plum | – |

**Notes on the presets.**
- **Per-shot override.** Allow per-shot `sunAz?` / `sunEl?` in `SHOTS` (story.ts) when a facade must be front-lit. Example: shot 2 town wide, az 120.
- **Golden backlight.** az 15 / el 9 puts the sun just outside the right frame edge for every golden camera. Its halo enters the frame, and 2 m cards cast ~13 m shadows toward the camera, as in s01-s04.
- **Head tints.** `charTint` values are the measured light colours for WHITE heads, which is what the reference uses. If our heads keep the peach skin #f7d6b6, use golden `[1.0, 0.88, 0.76]` and day `[1.0, 0.97, 0.96]` so head saturation stays ≤ .37 instead of .46.

### 9.2 New file `src/videos/bridge/shade.ts`: two-tone world shading + card shading

```ts
// Stylised two-tone lighting shared by all world materials and the character cards (three r175 chunk names).
import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.54, 1.47, 1.35) }, uShadeCol: { value: new THREE.Vector3(0.8, 0.71, 0.83) },
  uShadeLift: { value: new THREE.Vector3() }, uLambert: { value: 0.35 }, uSideK: { value: 0.82 }, uTerm: { value: 0.2 },
};
export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1, 0.94, 0.92) }, uCharShade: { value: 0.86 }, uGrad: { value: 0.07 },
  uBodyGrad: { value: 0.2 }, uSideTint: { value: new THREE.Vector3(0.92, 0.9, 0.96) },
};

// Capture the sun's shadow visibility inside three's light loop (directional light 0 = the only shadow caster;
// three sorts shadow-casting lights first). Only the UNROLLED index 0 compiles the shadow block.
export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace("directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
           "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]")
  .replace("vDirectionalShadowCoord[ i ] ) : 1.0;", "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;");
if (!LFB.includes("directLight.color *= sunVis")) throw new Error("shade.ts: three lights_fragment_begin changed");

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                               // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );                     // 0 = cast/form shadow, 1 = lit
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );    // up-facing a bit brighter
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );                             // keep some cosine modelling
  reflectedLight.directDiffuse = diffuseColor.rgb * mix( uShadeCol, lit, sunTerm ) * skyK + uShadeLift * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 );                               // hemisphere/fill no longer used here
}
#endif
`;
const DECL = "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm;";

/** Lambert (or Phong: its specular term is kept) -> two-tone. Call once per material, before first render. */
export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: T): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "twoTone1";
  return m;
}

// Character card: bright floor, scene tint, side gradient toward the sun (head soft, torso strong), lavender
// shadow side; receives shadows but only dims to uCharShade. Replaces the whole outgoing light (no emissive).
const CARD = /* glsl */ `
vec3 outgoingLight = diffuseColor.rgb * uCharTint;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = clamp( sunV.x * 1.4, -1.0, 1.0 );                                       // + = sun on screen right
  float u = clamp( ( vMapUv.x - 0.5 ) / 0.21, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 ); // -1..1 left..right
  float t = u * side;                                                                    // +1 = edge facing the sun
  float head = smoothstep( 0.55, 0.62, vMapUv.y );                                       // head zone vs torso
  float g = mix( uBodyGrad, uGrad, head );
  float dark = smoothstep( 0.1, 1.0, -t );                                               // crescent on the far side
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * ( g / max( uGrad, 1e-3 ) ) * 0.5 );
  float top = 1.0 + 0.055 * clamp( ( vMapUv.y - 0.72 ) / 0.15, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.03 * max( t, 0.0 );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift;
}
#endif
`;
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;")
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
  };
  m.customProgramCacheKey = () => "card1";
  return m;
}
```

What the card shader gives, using the model with our skin #f7d6b6:
- **Day.** Lit head #ecc6a4 (V .93). In shadow #e2bb9c (V .89), against today's #ae9786 (V .68).
- **Gradient.** Head about −14 % at the far edge (matches the .14 median); torso about −20 to −25 %, close to characters.md's 0.55-0.66 at the far edge with `bodyGrad` .2-.25.
- **Head zone.** The 0.55-0.62 v split and the 0.72 head centre assume the 600x1000 card with the head in the top third. Adjust them if characters.md changes the proportions.

### 9.3 `build.ts`: apply it everywhere the world gets a material

- `lam()`: `m = twoTone(new THREE.MeshLambertMaterial(make()))`.
- `toLambert()`: wrap the new Lambert the same way: `twoTone(new THREE.MeshLambertMaterial({...}))`.
- **Metal highlights** (the reference shows one soft highlight on metal only):
  - In `world.ts` use `M.iron = twoTone(new THREE.MeshPhongMaterial({ color: "#2c2f36", specular: "#8a8a8a", shininess: 60 }))` and `M.steel = twoTone(new THREE.MeshPhongMaterial({ color: "#9aa3b3", specular: "#b0b0b0", shininess: 45 }))`.
  - Phong keeps `directSpecular`, which is masked by the shadow because the sun colour was multiplied by `sunVis`.
- The water `MeshLambertMaterial` in world.ts should also go through `twoTone()`, so the bridge shadow on the river takes the shade colour.

### 9.4 `world.ts`: rig, sun per shot, uniforms, blobs

In the constructor:

```ts
import { TONE, CHAR, twoTone } from "./shade";
// sun disc direction for depth.md's sky/sun sprite: keep a vector
private sunDir = new THREE.Vector3();
// contact blobs: one instanced multiply-decal, drawn after ground (renderOrder 0.5) and before cards (renderOrder 1)
private blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: { uRatio: { value: new THREE.Color(0.62, 0.58, 0.58) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform vec3 uRatio; varying vec2 vUv; void main(){ float r = length(vUv * 2.0 - 1.0); float m = 1.0 - smoothstep(0.72, 1.0, r); gl_FragColor = vec4(mix(vec3(1.0), uRatio, m), 1.0); }",
  transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
}), 160);
// ...in the constructor body: this.blobs.renderOrder = 0.5; this.blobs.frustumCulled = false; R.add(this.blobs);
// and give every Actor mesh renderOrder = 1 (cast.ts), so cards are drawn over the multiplied ground.
```

In `update()`, replace the "light, sky, fog" block:

```ts
const L = LIGHTS[s.light];
// camera-relative sun, frozen per shot: use the camera at the shot's first frame
const c0 = camAt(id, s.a);
let fx = c0.look[0] - c0.pos[0], fz = c0.look[2] - c0.pos[2]; const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
const sunDir = this.sunDir.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el));
this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
this.fill.intensity = 0;                                    // not used by the two-tone shading
const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
// (shadow camera as today)
this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
(this.blobs.material as THREE.ShaderMaterial).uniforms.uRatio.value.setRGB(...L.blob);
// sky + fog: depth.md 6.5 (top/hor/skyCurve/fog/fogNear/fogFar); sun disc sprite (depth.md 6.4) at cam + sunDir*900, colour L.sunDisc
```

In the actor loop:
- Delete `a.mat.emissive.set(tint)`.
- Add `a.mesh.castShadow = L.actorShadow;`.
- Add one blob per standing card (skip `crowd: "water"` shots and swing riders):

```ts
const hl = Math.hypot(sunDir.x, sunDir.z) || 1, ox = -sunDir.x / hl, oz = -sunDir.z / hl;   // away from the sun
this.e.set(-Math.PI / 2, Math.atan2(-ox, -oz), 0, "YXZ");                                     // long axis along shadow
this.m4.compose(this.v.set(p.x + ox * 0.25 * sc2, p.y + 0.012, p.z + oz * 0.25 * sc2), this.q.setFromEuler(this.e),
                this.s3.set(0.7 * sc2, 1.1 * sc2, 1));
this.blobs.setMatrixAt(bi++, this.m4);
// after the loop: this.blobs.count = bi; this.blobs.instanceMatrix.needsUpdate = true;
```

Blob values: an ellipse 0.7 × 1.1 m offset 0.25 m away from the sun. Its multiply is `L.blob` (day Y ≈ .59 = the
reference .52-.74). The soft rim is the outer 28 % of the radius, ≈ 0.1 m, which is ~10-14 px @720 in a medium shot (reference 3-12).

**Day vs golden card shadows.**
- In day the cards do not cast: with az 75 the sun is only 15° off the card plane, so the card would cast a thin sliver of a shadow. Reference day frames show blobs instead.
- In golden they cast long silhouettes plus a light contact blob, as in s01-s04.
- This refines characters.md's "keep the cast shadow + blob".

### 9.5 `cast.ts`: Actor material

```ts
import { cardShade } from "./shade";
this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
this.mat.alphaToCoverage = true;
this.mesh.receiveShadow = true;           // keeps sunVis (dims to 0.86-0.88 only)
this.mesh.renderOrder = 1;                // drawn after the contact blobs
bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }   // no emissiveMap any more
```

The `customDepthMaterial` (RGBADepthPacking, alphaTest 0.5) stays as it is. It also works with VSM if that is ever turned on.

### 9.6 Shadow-map settings

- **Keep `shadows` (PCFSoftShadowMap).** mapSize 4096 and the existing focus-fitted frustum `Rr = clamp(dist·1.15 + 7, 12, 95)`.
  - Texel = 2Rr/4096 (6 mm close-up, 4.6 cm wide).
  - In-focus edges stay 3-10 px @720, the same as the reference's 3-12. Do not add PCSS or big blur radii; DOF supplies the foreground softness.
- **Bias.**
  - Day: `bias −0.00025`, `normalBias 0.015·Rr/12` (as today).
  - Golden, with the sun at 9°: `bias −0.0006`, `normalBias 0.03·Rr/12` against acne on the grazing ground.
  - With two-tone colours, acne shows as violet speckles, so check the swing shot first.
- **Shadow reach.** At el 9° a 2 m card throws a ~13 m shadow, so keep `Rr ≥ 14` in golden shots. The existing clamp of 12 is just enough near the camera; use `Math.max(Rr, 16)` when `s.light === "golden"`.
- **Optional, only if edges still look too crisp after DOF.** `<ThreeCanvas shadows="variance">` with `sun.shadow.radius = 3`, `sun.shadow.blurSamples = 12`. It costs a blur pass; light bleed is fine at these ratios.

### 9.7 AO

**Do not add SSAOEffect.**
- The reference has no AO darkening (section 4).
- In postprocessing 6.37 it needs a `NormalPass`: a second full scene render that ignores our alpha-tested cards. It would add grime the reference does not have.
- If it is ever wanted for interiors:

```ts
new SSAOEffect(camera, normalPass.texture, { worldDistanceThreshold: 1, worldDistanceFalloff: 0.3,
  worldProximityThreshold: 0.4, worldProximityFalloff: 0.1, intensity: 1.2, radius: 0.05, samples: 9, rings: 4,
  luminanceInfluence: 0.7, resolutionScale: 0.5, color: new Color("#5b4a6a") })
```

Contact comes from:
- the blobs (9.4);
- the ink line (ink report);
- the two-tone cast shadows.

### 9.8 Calibration loop (first render after implementing)

1. Render the same test stills (b_100, b_1810, b_1900, c_1450, b_1500, b_1680, c_1745).
2. Run, in `references/lighting`:
   - `python scripts/run_auto.py` (Q01/Q02) and `python scripts/run_pairs.py` (P01/P02). Boxes are in pixel coordinates, so re-pick them if the framing moved.
   - `python scripts/heads_ours.py`
   - `python scripts/grade.py`
3. Check these targets:

| Measure | Target |
|---|---|
| Day deck/paving shade/lit Y | **.45-.55**; per-channel R ≥ G ≈ B; sat not lower than lit |
| Golden ground lit | V ≥ .75, hue 25-35° |
| Golden shade | B ratio ≥ 1.3 (aim 2-3), hue 240-260° |
| Heads | V ≥ .86 everywhere, \|grad_lr\| .10-.17, grad_tb −.05 to −.13 |
| Day dark-band chroma | C ≥ 10, hue 20-60° |
| Sunset split_b | ≥ +15 |

If a shade ratio misses, scale that channel of `shade` by target/measured and repeat. The Neutral toe makes it slightly non-linear, so 2 rounds are usually enough.

## 10. Top 5 changes ranked by visual impact

| # | Change | Where | What it fixes |
|---|---|---|---|
| 1 | **Two-tone shadow colours** | `shade.ts` + `twoTone()` in `lam` / `toLambert` + LIGHTS lit/shade | Every frame: day shadows go from grey-muddy Y .25-.38 to warm Y .50 with saturation kept; golden shadows become violet-blue (B ≈ 3x lit) |
| 2 | **Golden as backlight** | camera-relative sun az 15° / el 9° + depth.md sunset sky and sun disc | Long shadows toward the camera, lit ground V ≥ .75, violet shade, sun glow at the frame edge. Shots 11-13 change from "dim orange day" to the reference's signature sunset |
| 3 | **Card shading** | `cardShade()`: no emissive, tint per scene, bright floor .86, side gradient toward the sun (head ~14 %, torso ~20-25 %), lavender far side | Heads stop going grey (V .68 → .89) or orange-dark (sat .62 → ~.3); characters belong to the light |
| 4 | **Day key from the side, frozen per shot** | az 75 / el 48 | Deck and rail shadows run across the frame and facades get a lit and a shade side, instead of flat front light in 29/41 keys |
| 5 | **Character ground shadows** | Offset soft multiply blobs (Y ~.6) under every standing card; card shadow casting off by day, on at golden | Replaces the hard rifle-and-leg silhouettes; grounds the crowd like the reference blobs |

Sky and fog (depth.md 6.5) rank next to #4 but are already specified there. Metal highlights (9.3) are small.
