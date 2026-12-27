# Teknik detail — kamera & transisi (§3–§4c)

Kode rig dan menu lengkap untuk `techniques.md` §3, §3b, §4, dan §4c. Prinsip memilih shot dan hierarki transisi ada di dokumen utama; buka file ini saat menulis rig kamera atau memilih transisi.

## Push-through (§3)

Tiga langkah pada rig `#world` (dunia utuh); kapan dipakai ada di
`techniques.md` §3 dan §4b:

```js
const camThrough = (atCut, {push=2.0, from=1.5, inDur=.5, outDur=.95,
                            oOut='50% 50%', oIn='50% 50%'} = {}) => {
  tl.set(rig, {transformOrigin:oOut}, atCut-inDur);
  tl.to (rig, {scale:push, duration:inDur, ease:'power2.in'}, atCut-inDur);
  tl.set(rig, {transformOrigin:oIn, scale:from}, atCut);
  tl.to (rig, {scale:1, duration:outDur, ease:'power3.out'}, atCut);
};
```


## Rig ukuran shot (§3b)

```js
const CAM = {s:1, fx:W/2, fy:H/2};                       // skala + titik fokus (koordinat dunia)
const shot  = (at, dur, s, fx, fy, ease='power2.inOut') => { CAM0 = {s, fx, fy}; return tl.to(CAM, {s, fx, fy, duration:dur, ease}, at); };   // PINDAH elemen (geser disengaja)
const cutTo = (at, s, fx, fy) => { CAM0 = {s, fx, fy}; tl.set(CAM, {s, fx, fy}, at); };   // lompat di titik cut
// ZOOM ke elemen: skala murni di sekitar titik tetap F (layar), skala logaritmik → geser & zoom terkunci.
// F dijepit ke area aman supaya terbaca sebagai zoom; subjek bisa berakhir sedikit di luar tengah.
let CAM0 = {...CAM};                                         // target terakhir, dilacak di JS (deterministik)
function shotZoom(at, dur, s, fx, fy, ease='power2.inOut'){ const a = {...CAM0}, o = {p:0};
  if (Math.abs(Math.log(s / a.s)) < .08) return shot(at, dur, s, fx, fy, ease);   // hampir tanpa zoom → geser biasa
  let sx = W/2 + ((a.fx*a.s - fx*s)/(a.s - s) - a.fx)*a.s, sy = H/2 + ((a.fy*a.s - fy*s)/(a.s - s) - a.fy)*a.s;
  sx = Math.min(W*.89, Math.max(W*.11, sx)); sy = Math.min(H*.83, Math.max(H*.17, sy));
  const Fx = a.fx + (sx - W/2)/a.s, Fy = a.fy + (sy - H/2)/a.s, l0 = Math.log(a.s), l1 = Math.log(s);
  CAM0 = {s, fx: Fx - (Fx - a.fx)*a.s/s, fy: Fy - (Fy - a.fy)*a.s/s};
  tl.fromTo(o, {p:0}, {p:1, duration:dur, ease, immediateRender:false, onUpdate(){ const z = Math.exp(l0 + (l1 - l0)*o.p);
    CAM.s = z; CAM.fx = Fx - (Fx - a.fx)*a.s/z; CAM.fy = Fy - (Fy - a.fy)*a.s/z; }}, at); }
// ukuran dari elemen: fill ≈ bagian frame yang diisi target (close-up besar, medium close-up sedang)
const rectIn = (el, root) => { let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return {x, y, w: el.offsetWidth, h: el.offsetHeight}; };          // elemen SVG: pakai getBBox()
const frameOn = (el, fill) => { const r = rectIn(el, world);
  return [Math.max(1, Math.min(W * fill / r.w, H * fill / r.h)), r.x + r.w / 2, r.y + r.h / 2]; };
// di render(t):
function applyCam(t){
  const s = CAM.s * (1 + .01 * Math.sin(t * .7));                  // napas halus di atas shot (opsional)
  let tx = W/2 - CAM.fx * s, ty = H/2 - CAM.fy * s;
  tx = Math.min(0, Math.max(W - W * s, tx)); ty = Math.min(0, Math.max(H - H * s, ty));   // tepi dunia tak tersingkap
  world.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; }
// contoh: shot(T, .8, ...frameOn($('#judul'), .6)); shot(T + 2, .7, 1, W/2, H/2);
```
Aturan satu sistem skala, lapisan HUD, dan pemeriksaannya ada di
`techniques.md` §3b.

## Pan 3D menyusur kalimat (§4)

Satu kalimat lebih lebar dari frame; kamera menyusurinya dan tiap kata
bangun saat dilewati (aturan di `techniques.md` §4):

```js
// x menaruh pivot di tengah frame; xPercent (relatif lebar kalimat)
// membawa kamera — bebas dari lebar font aktual
tl.set(line, {x:W/2, xPercent:-6, rotateY:10});          // parent: perspective
tl.to (line, {xPercent:-94, duration:2.9, ease:'power1.inOut'});
tl.to (line, {rotateY:-10,  duration:2.9, ease:'power1.inOut'});
// kata: dim → terang saat kamera lewat
tl.fromTo(words, {opacity:.2, yPercent:16, scale:.96},
  {opacity:1, yPercent:0, scale:1, duration:.55, ease:'power2.out',
   stagger: panDur/(nKata-1) * 0.95});
```


## Menu transisi (§4c)

Cara dan rasa tiap item; aturan memilihnya ada di `techniques.md` §4c:

| # | Transisi | Cara | Rasa |
|---|---|---|---|
| 1 | Push-through 3D | `camThrough` + lapisan dengan `translateZ` berbeda (perspective 1400px) sehingga lapisan depan lewat lebih cepat | menyelam ke dunia |
| 2 | Kartu/objek berputar masuk (`rotateY` −35° → 0, `perspective`) | objek berikutnya datang dari kedalaman sambil berputar, yang lama pergi sebaliknya | premium, taktil |
| 3 | Objek melewati lensa dengan KETEBALAN | logo ekstrusi/kartu kaca/tile 3D (bukan persegi datar) membesar 1 → 2,5×, blur berarah, frame tertutup sesaat | sinematik |
| 4 | Sapuan cahaya (light leak / bloom through) | cahaya menutup 40–60 % frame di titik cut, bukan 100 % | lembut |
| 5 | Mask reveal lewat bentuk brand | adegan baru terlihat lewat lubang berbentuk logo/huruf yang membesar (`clip-path`/`mask`) | brand kuat |
| 6 | Whip dengan blur berarah | dunia bergeser 120–200 px + blur 18 px, 0,3 dtk, ke arah yang berganti | energik |
| 7 | Rack focus / kedalaman | adegan lama diblur & diperkecil ke belakang, adegan baru tajam dari depan | naratif |
| 8 | Koreografi beririsan tanpa cut | elemen lama keluar cepat sementara elemen baru sudah masuk; kamera bernapas terus | mengalir |
| 9 | Ganti latar di balik #1–#5 | pergantian gelap↔terang/blok warna terjadi saat frame tertutup | segmen baru |

Transisi tanpa cut yang dibawa objek (benda adegan baru menjadi wipe, keluar dari
layar, match cut bentuk + ganti gaya render, tarik mundur menyingkap tujuan, tangan
penjemput, menembus simbol, parade mendorong, putar tipis → kartu warna membuka,
halaman naik bertumpuk, titik tumbuh, wadah mekar/menyusut, hasil menjauh jadi
kalimat, zoom ke potongan UI, meredup lalu berganti, hapus-ketik) ada di `opener-konsep.md` → "Menu transisi yang
dibawa benda".
