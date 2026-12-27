# Teknik — resep efek yang sudah teruji

Resep dinyatakan generik; angka adalah titik awal yang terbukti enak, bukan
hukum. Font, warna, dan konten selalu milik brand user. Dokumen ini memegang
aturan dan angka kunci; kode lengkap dan menu panjang ada di file detail di
akhir dokumen — buka hanya yang sedang dikerjakan.

## 1. Tipografi hidup

Kaku: semua judul KAPITAL SEMUA, font lebar bobot 800, selalu tengah, stagger
huruf sama, tanpa penekanan/variasi ukuran. Hidup: sentence case bobot 500,
SATU kata kunci ditekankan, tanda baca muncul terpisah, ukuran dan arah masuk
bergantian, sebagian kalimat di dekat objeknya, adegan gelap bergantian terang.

> Pill biru mengembang dari kiri + bintang kecil adalah TANDA TANGAN satu
> proyek, bukan aturan. Aturannya hanya: kalimat punya penekanan. Sorotan
> kata OPSIONAL — penekanan bisa dari kata per kata redup → penuh, ukuran,
> jeda, ikon/UI di samping kata. Bila sorotan dipakai, BENTUK dipilih di
> style brief, konsisten satu video, tidak wajib tiap kalimat; ORNAMEN
> opsional dari bentuk brand. Pill + bintang yang sama di dua proyek =
> menyalin kulit.

Menu penekanan (satu per video; `tanpa` sah; tabel + CSS/JS di
`techniques-typography.md`): `tanpa` · `pill` blok mengembang dari kiri ·
`under` garis bawah menggambar · `marker` stabilo miring transparan ·
`box` kotak garis tipis · `color` hanya warna kata · `strike` coret lalu
kata pengganti ("bukan X, tapi Y").

Hanya `.txt` di-split per huruf; sorotan `.hl` dan tanda baca `.txt2` punya
tween sendiri. Urutan bersorotan: pintu teks (`inUp`/`inLeft`) → 0,4–0,6 dtk
kemudian `mark(hl)` → `popDot` 0,25 dtk setelahnya, HANYA bila kalimat memang
bertanda baca. Tanpa sorotan hapus span `.hl`; tanpa tanda baca hapus `.txt2`
(default judul/klaim).

Aturan keras:
1. Sentence case, bobot 500–600. Kapital semua + 800 + font lebar hanya SATU
   adegan penekanan.
2. Sorotan diputuskan di style brief; bila dipakai satu bentuk per video,
   tidak tiap kalimat, beda dari proyek sebelumnya, ornamen tidak default.
   Kalimat datar tanpa penekanan apa pun ditolak.
3. Dua adegan berturut-turut tidak sama dalam ukuran (sm/md/lg/xl), arah
   masuk (inUp/inLeft), posisi (tengah / dekat objek / kiri-atas).
4. Kalimat panjang: dua baris bobot berbeda (500 lalu 600), atau baris kedua
   `.txt2` yang pop menyusul.
5. Judul/klaim/frase pendek DEFAULT TANPA TITIK (terutama ≤ 4 kata). Tanda
   baca hanya bila mengubah arti/irama: `?` pertanyaan sungguhan, titik untuk
   gaya dua kalimat pendek yang disengaja, `!` sangat jarang; gaya diputuskan
   sekali di brief, konsisten, muncul terakhir sebagai elemen terpisah.
   Jangan menambah titik hanya karena resep punya `popDot`.
6. Teks menempel objek (mockup, kartu) diposisikan di sisinya (`.pos` +
   left/top), bukan dipaksa tengah di atas objek.

## 1b. Kontras: latar tunduk pada teks

Acuan gagal: 96 batang cahaya putih ber-bloom lebih terang dari judulnya.
- **Kantong teks**: luminance latar di area teks ≤ 25 % untuk teks putih,
  ≥ 80 % untuk teks ink. Latar ramai → `.pocket` radial gelap 55 % →
  transparan di bawah teks, dinyalakan bersama teks.
- Elemen latar apa pun: warna palet sisi GELAP (bukan putih), opacity ≤ .35
  di kantong teks, elemen terang terlihat ≤ 40, ukuran kecil. Bloom hanya
  objek (threshold §6).
- Uji: frame judul penuh ke grayscale; ada latar seterang huruf = terlalu
  ramai. Teks disembunyikan, latar harus TENANG, bukan "menarik".
- Selang-seling gelap–terang antar adegan mengalahkan efek di dalam adegan.

## 2. Motion blur berarah — `feGaussianBlur` SVG

`filter: blur()` CSS ke segala arah = "tidak fokus". Motion blur searah gerak:
`stdDeviation="x y"` terpisah. Filter dibuat sekali per tween, kotak
dilebarkan (`x/y:-70%`, `width/height:240%`; default memotong ekor). Tween
30→0 masuk, 0→50 keluar, sumbu ikut arah (horizontal `` `${v} ${v*0.08}` ``).
Pasang saat tween mulai, LEPAS saat selesai (`filter:'none'`) — filter SVG
terus-menerus dirasterisasi ulang tiap frame.

## 3. Kamera: push-through (opsional, termotivasi)

Transisi menu §4c, jatah ±1 per video, hanya bila beralasan (§4b). Pada rig
`#world` (kode `camThrough` di `techniques-camera.md`): dorong MASUK ke teks
pergi (`power2.in`, scale ~2,0/0,5 dtk), cut, tarik MUNDUR dari teks baru
lahir oversized (`power3.out`, dari ~1,5/0,95 dtk). Lompatan scale di cut tak
terlihat karena frame kosong/tertutup light leak — sengaja. `transformOrigin`
menunjuk POSISI TEKS (hero tengah; teks atas ~'50% 22%'). Sinkron WebGL
`camZ` menambah kedalaman; rig DOM yang membawa rasa "kamera".

## 3b. Ukuran shot — kamera ke elemen

"Zoom in-out" = **pergantian ukuran shot** ke elemen yang bercerita lalu
mundur; napas beberapa persen (§4b) lapisan dasar, bukan jawaban statis.
Skala dari ukuran elemen: **wide** seluruh komposisi, **medium close-up**
elemen + sedikit konteks (⅓–½ frame), **close-up** satu elemen/detail
sebagian besar frame.
- Fokus = pusat elemen yang *sedang* bercerita (teks baru, benda tiba, tombol
  diklik, detail disebut). Kamera menyambut, bukan mengejar.
- Ikuti ketukan isi: dekat A → wide → dekat B; variasikan ukuran. Dua tempo:
  perpindahan shot ringkas ease in-out, push pelan sine saat menahan
  (termasuk penutup logo/CTA — jangan membeku).
- Cut boleh mendarat langsung di close-up; video boleh dibuka close-up.
- Jangan bolak-balik lebih cepat dari sempat membaca; teks muncul setelah
  kamera tiba.
- **Jangan "geser dulu baru zoom"**: tween fokus+skala linear terpisah
  membuat geser terlihat duluan. Zoom ke elemen terlihat = titik-tetap skala
  logaritmik `shotZoom()`; `shot()` linear hanya PINDAH elemen. Rumus:
  `kartun-panggung.md` Hukum 1; rig di `techniques-camera.md`.
- Satu sistem skala per pembungkus: pakai `shot()` → jangan tween `scale`
  `#world` dari `breathe()`/push-through, tumpuk napas di `applyCam`.
  Starter explainer: `look()` shot ke titik, `home()` wide. Dunia overscan
  agar klem tepi tak mengunci shot.
- Elemen dunia ikut zoom; label/caption/HUD di lapisan layar luar rig.
  Kamera lokal per babak boleh; shake impact pembungkus terpisah.
- Periksa puncak tiap shot: teks tak terpotong, tepi dunia tak tersingkap,
  raster ≥ skala × ukuran tampil.

## 4. Pan 3D menyusur kalimat

1 (maks 2) segmen istimewa: kalimat LEBIH LEBAR dari frame, kamera menyusuri,
kata bangun saat dilewati (kode di `techniques-camera.md`). Pivot tengah
(`x:W/2`), `xPercent` −6 → −94, `rotateY` 10° → −10°, ~2,9 dtk
`power1.inOut`, parent `perspective`. Kata di depan redup ~20% menunggu, yang
dilewati tetap terang; `rotateY` berayun = dolly melengkung; WebGL `camX`
ikut searah untuk paralaks.

## 4b. Transisi antar adegan — hierarki

Murahan: whip translasi (gap hitam, "pindah halaman"), spin/yaw/roll kejut
(bahasa preset editor). Urutan benar:
1. **Kamera bernapas** selalu: drift zoom `sine.inOut` ±4–5%/adegan, arah
   bergantian, dirantai tanpa lompatan; tak pernah diam/menyentak. Lapisan
   dasar saja — zoom terbaca dari §3b.
2. **Koreografi beririsan**: elemen lama keluar cepat (`power2.in`, blur
   berarah) SAMBIL yang baru masuk; irisan waktunya yang menghidupkan.
3. **Object wipe**: ornamen menyapu dekat lensa menutup frame di cut, adegan
   berganti di baliknya; z ≈ camZ−3, scale ~2× tinggi frame pada jarak itu,
   diagonal `power1.inOut` ~1 dtk, puncak skala di cut, arah bergantian.
   Tween lama menulis properti sama membunuh wipe — cek overlap.
4. **Zoom termotivasi** push-through ±1/video hanya beralasan (menyelam ke
   layar mockup, lubang logo). Kamera ke area UI diklik bukan jatah ini (§8).

Element exit bagus: elemen lama terbang melewati lensa (scale ~2,2 + blur +
stagger), kamera menyusul halus tanpa lompatan.

### 4c. Menu transisi — bukan balok persegi menyapu

Balok datar raksasa melintas miring = aneh, murah, mudah terulang. Yang
berhasil berkedalaman (cara/rasa di `techniques-camera.md`): 1 push-through
3D berlapis `translateZ` · 2 kartu berputar masuk `rotateY` −35°→0 ·
3 objek berKETEBALAN melewati lensa 1→2,5× · 4 sapuan cahaya menutup
40–60 % frame di cut · 5 mask bentuk brand membesar · 6 whip blur berarah
120–200 px/18 px/0,3 dtk · 7 rack focus · 8 koreografi beririsan tanpa cut ·
9 ganti latar di balik #1–#5. Minimal DUA jenis per video, SATU berkedalaman,
wipe ≤ 2. Ditolak default: balok datar penuh frame, garis tipis menyapu, satu
jenis di semua cut. Wipe hanya objek bermakna berkedalaman (kartu kaca, logo
ekstrusi, tile).

Transisi tanpa cut dibawa objek (wipe benda baru, match cut + ganti gaya
render, tarik mundur, tangan penjemput, menembus simbol, parade, halaman
bertumpuk, titik tumbuh, wadah mekar, zoom potongan UI, hapus-ketik, dll.):
`opener-konsep.md` → "Menu transisi yang dibawa benda". Medan warna palet
yang MENJADI latar berikutnya (logo diam, berbalik warna di garis medan)
bukan balok dekoratif: boleh ≤ 2/video.

## 5. Light leak transisi

Bukan garis menyapu, tapi bola cahaya lembut merembes dari tepi bergantian
kiri/kanan: div ±2400px radial inti terang → transparan, `blur(64px)`,
`mix-blend-mode:screen`, lapisan PALING ATAS di atas vignette (cahaya depan
lensa). Masuk `sine.in` 40% → keluar `sine.out` 60%, drift diagonal pelan,
warna aksen brand.

## 6. Glow yang benar

**Glow semua judul = kusam dan norak.** Judul putih penuh +
`text-shadow:0 4px 28px rgba(0,0,0,.5)` saja. Glow untuk OBJEK produk:
tile/kartu (rim terang + inner glow dari bawah), mockup, ornamen, bar
spektrum. Elemen realistis (baris app store, tombol) tanpa glow. Bloom
`threshold ≥ .5` (resep §7: .52; kantong teks ≥ .55); rendah = latar mekar,
frame putih.

## 7. Latar Three.js

Lapisan belakang→depan diikat `state` (angka lengkap di
`techniques-background.md`): nebula fbm `NormalBlending` (additive menumpuk
lewat bloom → putih), horizon menyala, atas redup ~70%; debu 1000–1500
`Points` ∝1/z kelip sinus; grid lantai `fwidth` fade jauh sebelum horizon,
opasitas 0,2–0,6; ornamen 3D ekstrusi bevel `MeshStandardMaterial` (Basic =
flat = PPT), goyang Y sinus ±0,55 rad jangan putar penuh, satu hero melintas
saat transisi; tunnel partikel pendek ≤300 opasitas ≤0,6; bloom
`UnrealBloomPass(.75–.95, .7, .52)` + denyut beat; kamera `camZ` per adegan +
sway + shake beat. Gradient murah: div `screen` radial aksen bawah-tengah di
dalam `#world`.

## 7b. Latar terang & pergantian latar

Gelap §7 satu bahasa saja. Contoh diterima (gelap masalah → terang solusi →
gelap penekanan → blok warna CTA) bukan templat: terang bisa gradien dua
warna, pastel blob, blok solid, kertas bertekstur, foto bergradasi (CSS/JS
`.paper` di `techniques-background.md`). Berganti direncanakan di brief:
mood/topik berubah, brand warna-warni, atau aksi layar (toggle, benda
menutup lensa, ikon memenuhi frame). Satu mood boleh satu warna asal tetap
BERGERAK (§7c). Tidak sah: gelap otomatis karena starter, pergantian tanpa
pemicu/cross-fade tanpa sebab. Berganti di cut/ketukan di balik wipe/benda
atau akibat aksi; teks `.ink`, pocket mati di terang, vignette 0,3–0,4, bloom
mati, keadaan awal dipulihkan di t=0 untuk loop.

## 7c. Menu gerak latar

Batang cahaya melesat samping di semua produk lahir dari "gerak tiap detik"
dibaca sempit. Pilih di brief, beda dari proyek sebelumnya (catatan lengkap
di `techniques-background.md`): 1 tekstur + napas kamera + gerak halus ·
2 gradien besar berpindah 8–15 dtk · 3 blob mengambang ±60 px/4–6 dtk ·
4 grain hidup offset dari `t` · 5 sapuan cahaya SEKALI/segmen · 6 geometri
besar berputar 20–40 dtk, 2 parallax · 7 partikel NAIK (opacity ≤ .35 di
kantong) · 8 grid bernapas 1,0↔1,04/6–10 dtk tanpa scroll · 9 teks hantu
kontras ≥ .12 · 10 foto Ken Burns + parallax, gradasi gelap sisi teks ·
11 aliran horizontal HANYA tema kecepatan/aliran (dua proyek berturut =
hindari) · 12 medan warna palet snap 0,15–0,3 dtk dipicu benda/UI/ketukan.
Satu bahasa per opener (dua bila latar berganti), baris "gerak latar" di
brief terpisah dari "tanda tangan gerak" objek/teks. WebGL: nebula+napas=#1,
debu naik=#7, tunnel=#11. Latar tak pernah diam; ganti warna §7b boleh
ditumpuk di bahasa mana pun.

## 7d. Permukaan latar & grainy gradient

Kantong teks (§1b) bukan perintah latar flat; latar diterima kaya. Menu (CSS
di `techniques-background.md`, dari token palet): a glow horizon · b duotone
diagonal · c mesh terang blob 800–1200 px drift ±60 · d spotlight+tint ·
e langit berlapis · f tekstur+tint multiply/overlay .1–.3 · g grainy
gradient. Flat satu warna hanya poster color-block bergrain dan flat-pop
berfoto yang berganti cepat terisi objek. Setiap latar ≥ 2 lapis, warna
palet bukan hitam/putih murni.

**Grainy gradient**: gradien jenuh lembut + butiran halus merata (rasa cetak,
dither anti-banding). Gradien DI BENTUK (lingkaran, lubang, kelopak, lapisan
konsentris): bercahaya dari dalam memudar ke gelap, tepi tajam isi lembut;
palet 2–3 warna berjauhan (biru ↔ oranye, teal ↔ krem, ungu ↔ merah muda) di dasar gelap; butiran monokrom seluruh frame
(latar+objek) sama di terang/gelap; gerak tenang, kamera menembus lubang,
bola cahaya kecil memandu mata. Resep di `techniques-background.md`
(`feTurbulence` .65–.9 @1080p = 1–2 px; overlay .15–.3 gelap, multiply
.08–.15 terang; hidup deterministik 12×/dtk dari `t`). Encode
`-crf 10–12 -tune grain`/bitrate tinggi, periksa MP4 bukan browser; unggahan
resolusi rendah menghilangkan butiran — butiran agak besar lebih tahan.
Kantong teks tetap diuji; teks kecil boleh di atas grain. Ini kulit, bukan
kerangka — konsep/transisi dari `opener-konsep.md`.

## 7e. Gaya render objek — satu keluarga per video

Dua keluarga hanya bila pergantian jadi momen; campur tanpa alasan = aset
stok. Ditulis di brief, beda proyek sebelumnya (detail di
`techniques-background.md`): flat solid · flat + titik warna · soft 3D/clay
roughness .7–.9 · glossy clearcoat 1 + envMap · kaca/bola bercahaya
transmission 1 · isometrik 30° · logam/marmer PBR+HDRI+DOF · garis neon
gelap · ilustrasi karakter flat. Objek realistis: gambar/video generator atau
render 3D dianimasikan sebagai lapisan; jangan paksa Three.js di bawah mutu.

## 8. Tile ikon & mockup UI

Tile (satu opsi fitur, bukan default; jumlah ikut fitur, bukan selalu tiga;
menu `opener-konsep.md`): rounded-square ±210px, rim aksen 2px, inner glow
dari bawah (radial 50% 115%), ikon stroke putih 3,5–4,5 + `drop-shadow`,
label 1–2 kata, masuk `back.out(1.9)` stagger 0,15. Mockup: radius besar +
`overflow:hidden`, FONT & WARNA PRODUK ASLI, elemen hidup dari sumber data
sama dengan latar 3D, masuk sebagai OBJEK dari bawah rotateY ±10–24°
`perspective`, bukan kolom layout. UI app/SaaS lengkap: `opener-konsep.md`
"Animasi UI untuk app & SaaS".

**Kamera mengikuti klik UI** (UI penuh + kursor saja = rekaman diam, klik tak
terbaca): dekati 0,3–0,5 dtk sebelum kursor tiba (scale 1,4–2,2,
`power2.inOut` 0,6–0,9 dtk, target sedikit di atas tengah); klik terbaca
(kursor jeda ±0,2 dtk, tombol .92→1, sorot tipis, kamera nyaris diam); ikuti
hasil mundur/geser 0,7–1 dtk tanpa lompat; hanya 1–3 klik penting per babak,
adegan dasbor tenang boleh tanpa zoom, jangan masuk-keluar < ±1,5 dtk; halus
tanpa blur radial. Kode `camTo`/`camWide` di `techniques-ui-video.md`;
kursor di dalam pembungkus UI, target bersarang dijumlah `offsetLeft/Top`.

## 9. Ketikan & angka hidup (deterministik)

Ketikan hanya bila memang diketik di dunia konsep, bukan kotak input tiap
opener: tween `{i:0}→{i:n}` `ease:'none'`, `slice(0, Math.round(o.i))`, bukan
setInterval. Counter `base + (t - tStart)` diformat di render loop.
Sparkline/spektrum: jumlah sinus beda frekuensi atas `t`.

## 9b. Video sebagai layer footage

Klip = layer footage: dipotong, diposisikan, di-mask, di-grade, dianimasikan
bersama elemen lain; semua starter punya `clip()` (API/format/ffmpeg di
`techniques-ui-video.md`).
- Kapan: gerak nyata jadi bukti (rekaman produk, pemakaian, proses, suasana),
  momen 3–8 dtk, bukan pengganti motion design; teks/angka/anotasi tetap
  hidup di atasnya. Gambar cukup → gambar.
- Sumber ditanyakan ke user (seperti foto, `opener-konsep.md`): file user
  prioritas; Higgsfield bila disetujui, cek biaya, gambar gaya proyek →
  image-to-video paling konsisten; stok berlisensi. Faktual: label
  "ilustrasi/rekonstruksi", wajah nyata tak di-generate.
- Format MP4 H.264 `yuv420p`+`faststart`/WebM VP9, tanpa suara, 720–1080p,
  dipotong seperlunya; deliverable `index.html` + `assets/`, sebutkan ke user.
- Animasikan PEMBUNGKUS bukan `<video>`: dalam perangkat/wadah `clip-path`,
  belahan layar, layar penuh bergrade + kantong teks §1b; atur `in/out`,
  `rate`, `hold`.
- Ikut jam timeline (koreksi selisih > 0,2 dtk, scrub seek tepat); tanpa
  `autoplay`/`loop`/`play()` sendiri. `OPENER.seekFrame` menunggu frame
  klip; snap/export menunggu `clipsReady()`. Di luar rentang: `autoAlpha`
  sembunyi, video jeda.
- ≤ 2–3 klip bersamaan; ekspor lebih lambat; ±1 frame real-time wajar,
  ekspor presisi; periksa `snap.mjs` di detik berklip.

## 10. Jebakan

Gejala → sebab → obat lengkap di `techniques-traps.md`, termasuk:
frame putih (bloom rendah + additive), elemen flash sebelum masuk (state
awal `opacity:0` harus di CSS `.ch`/`.hl-t`/tanda baca), scrub tak konsisten
(random/akumulasi), split salah lebar (tunggu `document.fonts.ready`),
screenshot scrub tertinggal (pakai `OPENER.seek`).

## Detail Files

- `references/techniques-typography.md` — menu penekanan §1, CSS
  `.line`/`.hl`, markup, JS `inUp`/`inLeft`/`outUp`/`outLeft`/`mark`/
  `popDot`. Open with `muse.read` when writing typography code or choosing
  a highlight shape.
- `references/techniques-camera.md` — `camThrough` (§3), rig
  `shot`/`cutTo`/`shotZoom`/`frameOn`/`applyCam` (§3b), pan 3D (§4), menu
  transisi §4c cara+rasa. Open with `muse.read` when writing the camera rig
  or choosing a transition.
- `references/techniques-background.md` — lapisan Three.js (§7), `.paper`
  terang (§7b), menu gerak §7c, permukaan §7d + resep grainy gradient, gaya
  render §7e. Open with `muse.read` when choosing background motion/surface
  or render style, or writing Three.js/grainy backgrounds.
- `references/techniques-ui-video.md` — `camTo`/`camWide` (§8), video
  footage §9b: sumber, format, ffmpeg, pola, API `clip()`, sinkron,
  jaga-jaga. Open with `muse.read` when writing UI-camera code or mounting
  a clip.
- `references/techniques-traps.md` — tabel jebakan §10 gejala/sebab/obat.
  Open with `muse.read` when render or scrub output deviates from plan.
