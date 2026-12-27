# Edit talking head — rekaman orang bicara jadi video bergrafis

Dipakai saat user mengirim **rekaman orang bicara** (vertikal atau mendatar) untuk "diedit": jeda
dirapikan, caption per kata, judul, grafis, b-roll, kamera tidak diam. Rekaman adalah **lapisan
dasar**; grafis disusun di atasnya.

Starter: `assets/starter-talking-head.html` · Skrip: `scripts/potong-jeda.py`,
`scripts/potong-ulang.py`, `scripts/kata-dari-transkrip.py`, `scripts/palet-dari-rekaman.py`,
`scripts/pisah-subjek.py`, `scripts/sfx.py`, `scripts/serve.py`, `scripts/export-frames.mjs`.
Rincian tiap tahap ada di berkas detail di akhir dokumen ini — buka yang relevan sebelum tahap itu.

## Tiga gerbang yang tidak boleh dilewati

1. **Rancangan dulu, baru video.** Setelah transkrip dan peta ketukan jadi, **berhenti** dan kirim
   rancangannya; jangan menyusun HTML sebelum user menyetujui. Rancangan murah diubah, video mahal
   diubah, dan transkrip otomatis sering salah pada nama, istilah, angka, kata gaul.
2. **HTML dulu, MP4 belakangan.** Hasil pertama pratinjau HTML yang bisa diputar/di-scrub
   (`?debug=1`); MP4 hanya bila user meminta (render frame demi frame lama, tiap revisi render
   ulang). HTML selesai → **jalankan `scripts/serve.py` di port bebas dan buka pratinjaunya**
   tanpa diminta; port bawaan dipakai proses lain, pindah port, jangan berhenti.
3. **Versi pertama harus sudah padat.** Versi tipis (caption seragam kecil, satu-dua penekanan,
   tanpa objek di belakang orang) berujung "rombak semua". Hitung penekanan, objek belakang,
   b-roll, variasi caption terhadap "Kepadatan" di bawah; yang kurang ditambah sebelum diserahkan.

Rancangan satu pesan berisi: jeda dipotong/dibiarkan (berapa, totalnya, mana yang disengaja —
tak dipotong otomatis; user diam, yang disengaja dibiarkan); rekomendasi buang bila ada (tabel
bernomor: waktu, teks, alasan, **bunyi sesudah dipotong**; user memilih semua/sebagian/**utuh**;
meragukan masuk "tolong dengarkan"; runtut → "Transkrip sudah runtut, tidak ada yang saya sarankan
dibuang."); transkrip lengkap berwaktu (saran buang dan kata meragukan ditandai, user membalas
perbaikan saja); peta per kalimat (→ wajah/zoom/penekanan/b-roll jenis+isi → kata kunci); posisi
caption + alasan; sisipan bila dipakai; pembagian wajah/b-roll + alasan (+ perkiraan gambar foto
beranimasi); palet+asal, perlakuan kata kunci, gaya render, beralasan; sumber data bertautan;
tawaran SFX satu baris; penutup menanyakan kesesuaian. Sesudah balasan: potong pilihan user,
transkrip ulang, koreksi masuk `WORDS` **sebelum** menyusun; waktu disesuaikan, peta tetap.

## Alur kerja — urutannya menentukan

**0. Cek alat di awal**: Python 3, ffmpeg, Whisper, torch+torchvision (RVM), Pillow, Node+puppeteer.
Sampaikan yang belum ada dalam satu pesan beserta perintah pasangnya, sarankan pasang **sebelum**
mulai (tanpa Whisper tak ada waktu per kata; tanpa ffmpeg jeda tak bisa dipotong). User menolak
memasang → jelaskan jalur pengganti (naskah user + setel manual, HTML tanpa MP4) satu kalimat.

**1. Periksa sumber**: `ffprobe` (durasi, ukuran, fps, audio), ambil 5–8 potret dan **lihat** —
subjek di sisi mana, seberapa besar, area mana kosong sepanjang durasi. Peta ruang kosong menentukan
tempat grafis.

**1b. Warna dari rekaman** (kecuali brand user): `python scripts/palet-dari-rekaman.py sumber.mp4`
— terang ruangan dari latar (bukan seluruh frame), netral latar jadi dasar panel, warna menonjol
nyata di frame dengan **kulit dikecualikan**, keluarannya `:root` caption+panel serona.

**2. Baca seluruh transkrip, cari yang tidak nyambung** — membaca, bukan pencocokan pola.
`python scripts/potong-ulang.py rekaman-mentah.mp4` memecah audio per jeda, mentranskrip tiap potongan sendiri
(Whisper utuh **melebur pengulangan dan awal gagal**), mencetak transkrip bernomor berwaktu
(`ulang-transkrip.txt`/`.json`) + petunjuk mekanis bahan periksa. Cari kalimat terputus, salah
sebut dikoreksi, diulang karena salah, tak nyambung, ucapan di luar isi, pengisi mengganggu.
**Jangan mengarang kesalahan**: runtut = nol rekomendasi; santai/pengulangan penekanan/gaya khas
bukan kesalahan; ragu → biarkan; rekomendasi menunjukkan bunyi sesudah dibuang; simpan versi
terakhir; user memutuskan; rentang waktu kata ±0,05 dtk; kata aneh bisa salah dengar — koreksi
transkripnya, bukan videonya.

**3. Potong pilihan user sebelum grafis** (salah ucap dan/atau jeda):

```
python scripts/potong-ulang.py rekaman-mentah.mp4 --rentang "12.35-14.10,31.80-32.45"
python scripts/potong-jeda.py rekaman-mentah.mp4 sumber-potong.mp4 --buang buang.json [--tanpa-jeda]
```

Utuh/tanpa rekomendasi → lewati perintah pertama; tak ada yang dipotong → rekaman mentah jadi
sumber, waktu kata dari `ulang-transkrip.json`, tanpa transkrip ulang. Potong video+audio satu
render; memotong belakangan menggeser semua caption dan grafis.

**3b. Transkrip berkas hasil potong** (waktu final):

```
whisper sumber-potong.mp4 --model small --language id --word_timestamps True --output_format json
python scripts/kata-dari-transkrip.py sumber-potong.json --kunci "kata,kunci" > kata.js
```

Hasilnya `WORDS` + titik awal frasa (kandidat kamera). Model kecil sering salah nama/istilah —
periksa; cek cache model dulu (unduh bisa lebih lama dari transkrip; menengah cukup); keluaran
UTF-8 (konsol Windows). **Jangan berasumsi MCP punya transkrip per kata**; periksa dulu. Tanpa
alat: naskah user + `silencedetect` + setel manual.

**4. Peta ketukan sebelum kode** (frasa → kata kunci → visual), kirim sebagai rancangan, tunggu
persetujuan. **Tidak semua frasa dapat grafis**: elemen baru tiap 2–4 dtk, sisanya wajah bicara.

**5. Susun di starter**: video dasar → b-roll (daftarkan rentang) → zoom awal kalimat ditekankan →
caption terakhir (tahu rentang b-roll yang dilewati).

## Bahasa edit (angka awal yang terbukti)

| Elemen | Aturan | Angka |
|---|---|---|
| Zoom rekaman | ease in-out di **awal kalimat** ditekankan, lalu diam sepanjang kalimat | 0,4–0,6 dtk; 1,08–1,18 |
| Zoom merayap/napas/goyang | **jangan** di lapisan video, terbaca getar | — |
| Blur | **tidak dipakai** (zoom, caption, penekanan) kecuali user meminta | — |
| Caption | per kata, masuk opacity + geser kecil; frasa 3–5 kata | kata biasa ≥ 4 % tinggi frame |
| Kata kunci caption | **satu per frasa tampil**, bukan sesekali | 2–2,5× kata biasa |
| Light leak | hanya pergantian bagian, bukan zoom/tiap potongan | 1–3/menit, total ±0,6–0,8 dtk |
| B-roll penuh layar | **wajib ada**; panjang/jumlah dari isi; kalimat utuh saja | ≥ 4 dtk/rentang |
| Wajah antar b-roll | lebih pendek → gabung b-roll atau batalkan satu | ≥ 3 dtk |
| Jeda cerna akhir panel | gerak selesai, keadaan akhir ditahan | ≈ 20 % panel, min 0,4 dtk |
| Penanda di b-roll | posisi **diukur dari gambar**, satu pembungkus ikut bergerak | — |
| Chip/label | masuk tepi, keluar sebelum menumpuk | 1,5–2,5 dtk, maks 2 |
| Klip dalam b-roll | adegan berganti, rentang tetap panjang, `clip()` | tiap 1,5–3 dtk |

**Area aman hanya untuk teks** (portrait): semua teks diberi **20 % kiri, 20 % kanan, 25 % bawah**,
berakhir di atas **75 % tinggi frame** (ukur batas bawah blok terpanjang); grafik boleh lebar
penuh; caption tak menutup mata/mulut/dagu. **Posisi caption dari ruang kosong**: bawah, tengah
bawah wajah, atau samping kepala; satu posisi utama, penekanan boleh samping; cek potret beberapa
detik. **Portrait tanpa teks samping kepala** kecuali reframe — penekanan lewat caption besar/
tulisan atas-belakang/objek belakang. **Landscape**: caption bawah maks ±60 % lebar; penekanan
samping 6–10/menit ±12–16 % tinggi **menggantikan** caption frasanya; **layar terbagi** untuk
penjelasan yang pembicaranya tetap perlu terlihat.

**Kepadatan per menit** — yang membuat edit "hidup" adalah jumlah keputusan: teks penekanan
**6–10** (samping kepala di landscape), objek belakang orang **3–5** (**bawaan bila kamera diam**), b-roll dari isi, zoom
**4–7**, light leak **1–3**, sisipan dari isi (satu per gagasan, keadaan berubah per kalimat),
caption **3 bentuk** per frasa, SFX mengikuti kejadian visual. Hitung di rancangan dan sebelum
menyerahkan; kolom kosong = belum selesai, bukan gaya minimal.

**Caption tiga bentuk dari makna frasa**: satu baris (biasa); bertumpuk kata kunci besar di bawah
untuk istilah/angka (**urutan kalimat tak berubah**); frasa besar 2–3 kata untuk pukulan. Seragam
satu baris kecil terasa subtitle terjemahan. **Gaya dipilih per proyek** (struktur tetap: dua
tingkat, satu kata kunci): perlakuan kata kunci dari tema — blok persegi, kontras huruf, satu
keluarga beda warna/berat, isi/gradien aksen, ukuran-berat, kapital+spasi lebar (gabung maks dua)
— tanpa bawaan, bukan meniru proyek lalu, pilihan+alasan di rancangan, satu perlakuan per video,
pasangan huruf dari konten (huruf kedua +10–20 %), blok aksen kontras ≥ 4,5:1 muncul bersama kata.
Tanpa kotak/pil belakang **seluruh baris** kecuali diminta. Sans standar tebal, **putih** (gelap
hanya diminta), **tanpa glow/stroke** kecuali diminta — terbaca lewat satu bayangan rapat kecil,
area tenang, tebal 700–900; tak cukup → pindah frasa; cek potret tersulit. Caption dan penekanan
**satu gaya** (beda ukuran/posisi). **Judul/label bukan subtitle**: huruf display beda, pembeda
konsisten, palet sama; kapitalisasi judul bahasa konten, subtitle kapitalisasi kalimat; judul
tampil **≥ 1,5–2 dtk sebelum adegan berganti**. **Tanpa label sudut/penomoran/tag menetap**.

## B-roll, zoom, light leak

**Jendela b-roll dipatok batas kalimat** — mulai/berhenti tengah kalimat paling merusak ritme.
Satu rentang menutup satu sampai banyak kalimat utuh (tiga–sepuluh berturut-turut wajar); potongan
di jeda antar kalimat; pukulan pendek enak di wajah. **Jumlah dari isi, bukan kuota**: penjelasan
sebab-akibat/proses/sejarah/data/cerita → b-roll panjang; kait pembuka/pendapat/pengakuan/titik
balik/ajakan → wajah, kembali di titik bermakna; alasan ditulis di rancangan. **Jangan bolak-balik**:
b-roll ≥ 4 dtk, wajah antaranya ≥ 3 dtk; pengantar butir daftar masuk b-roll butirnya; satu gagasan
satu rentang berbabak; tak dapat jendela ≥ 4 dtk tanpa bolak-balik → **jangan potong**, wajah +
penekanan/objek belakang. Ukur rentang berurutan di peta ketukan sebelum kode. **Caption mati selama
b-roll** (lewati frasa dalam rentang panel); kalimatnya harus dimengerti grafik+suara, beri label
panel 2–3 kata. **Gerak panel berhenti** ±20 % sebelum ujung (min 0,4 dtk) lalu ditahan — waktu
membaca; gerak dalam panel dipatok kata yang diucapkan, bukan dibagi rata.

**Jenis per kalimat**, boleh campur satu keluarga: motion graphic (angka/perbandingan/proses),
teks saja (pukulan/kutipan), foto spesifik kalimatnya (stok generik kalah dari teks saja), footage
(`clip()`), bukti sumber (klaim berangka), foto beranimasi (penjelasan panjang; hanya ada pembuat
gambar/aset user; latar kosong + objek terpisah dianimasikan, bukan foto di-zoom). Panel satu
gagasan dari elemen **berubah**. **Kamera b-roll wajib hidup**: dorongan 1,00→1,06, pindah shot ke
elemen disebut (`techniques.md` §3b), geser urutan, paralaks; selesai bersama keadaan akhir, di
wadah isi panel. **Gaya render dari tema, tanpa bawaan** (flat, clay, glossy, isometrik,
jurnalisme, katalog, kartun, sketsa); satu keluarga, satu dunia caption, bidang terisi bukan garis
karena mudah. **Grafis besar jadi b-roll penuh** (kecil saja boleh di area kosong); harus ada
bagian tanpa wajah; penanda diukur dari gambar. **Buka dan tutup dengan wajah**.

**Zoom memilih kalimat, bukan kata**: mulai jeda sebelum kalimat ditekankan, selesai kata-kata
pertama, ditahan sepanjang kalimat; kata penekanan lewat caption. 0,4–0,6 dtk `power2.inOut` tanpa
overshoot, keluar di jeda berikut; dari b-roll potong seketika lalu zoom frame pertama; 1,08–1,18;
kalimat berikut juga ditekankan → ganti ukuran dekat; >±4 dtk dibagi hanya di jeda napas/koma;
titik putar di wajah (±50 % lebar, 28–35 % tinggi); jangan tiap kalimat; cut zoom hanya diminta;
`fromTo` + `force3D: false`. Getar dari napas/goyang, zoom merayap, atau video tak di-seek — cek
per frame skala mulus, `currentTime` maju 1/fps. **Light leak** lapisan cahaya, bukan blur: 3–4
bidang besar masuk **bergantian** ±0,6–0,8 dtk, kilasan menutup frame, **potongan di puncaknya**,
luar jendela bersih; `screen`, `bocor()` ber-seed; pergantian bagian saja. Zoom/potongan bersih:
tanpa blur/flash/whip, caption tanpa motion blur, potret awal/tengah/akhir tajam.

## Sisipan dan objek di belakang orang

**Sisipan**: grafis kecil hidup di atas rekaman, wajah tetap terlihat — gagasan terlalu kecil
b-roll, terlalu penting caption saja. Letak dari ruang kosong (atas kepala portrait, samping
landscape/reframe, bawah wajah, membingkai frame, belakang orang); tak menutup mata/mulut, area
aman, tak tabrakan caption. **Satu sisipan sepanjang satu gagasan, keadaannya berubah tepat kata
terkait diucapkan** (daftar dicentang, bar/angka berubah, "A vs B" penanda berubah, status/proses
selesai). Gaya dirancang proyek ini, jangan menyalin contoh; teksnya judul/label; caption tetap
jalan kecuali sama persis; terbaca ponsel, tak mendominasi wajah.

**Objek di belakang orang** di antara dinding dan orangnya, kepala/bahu menutupi sebagian. Lapisan:
video → objek → potongan alpha orang (`pisah-subjek.py`, hanya rentang objek) → caption; tiga
pertama satu rig kamera. RVM **GPL-3.0** tak dibundel, model dipasang user — sebutkan pertama
memakai; hanya rentang perlu (CPU ±8 fps 720p); WebM VP9 alpha, `subjek(src, at, dur)`; periksa
`--pratinjau` magenta. Syarat: **bersinggungan siluet** terukur; **kamera diam**, handheld ditolak;
samakan ruangan; masuk dari balik badan tapi **tak terlihat sebelum detik masuk** (opacity);
tulisan besar belakang menggantikan frasa caption sama; **bawaan kamera diam** 3–5/menit di kata
kunci; foto penghias 3–4 berurutan sebagian tertutup; "bukan A, tapi B" dua benda kiri/kanan
berpenanda berlawanan; keluar sebelum kalimat berikut/b-roll. Pratinjau bisa selisih satu frame
(export presisi); WebM alpha bukan Safari.

## Warna, panel, bukti, sumber

Starter abu-abu netral sengaja — bukan untuk dipakai. Sumber warna: **brand user → rekaman →
topik** (rona beralasan isi, alasan di brief, sebutkan ke user). **Aksen tak sekeluarga dinding**
(jarak rona ≥ 60° atau dinding saturasi ≤ 2 %); caption dan panel **serona**; jangan warna proyek
lalu; **kulit bukan sumber aksen**; aksen kontras ≥ 3:1. **Terang panel = terang rekaman** atau
berkedip; bandingkan potret wajah+panel; token panel dipisah caption; **aksen hanya yang
dibicarakan**; semua token. **Anti-slide**: tanpa label sudut, penomoran, garis pembingkai, baris
kaki, judul mengulang ucapan — grafiknya jadi judul (angka ±sepertiga tinggi, label menempel
bentuk, sapuan aksen); keterangan sumber menempel bawah kartu bukti. **Klaim berangka = b-roll
bukti**: tangkapan layar sumber asli utuh (isi bawah judul ikut), kartu tengah tak digulir bila
muat, baris angka disorot **diukur dari gambar**, label sumber, sumber disebutkan; tanpa
berbayar/login/brand hiasan; user menolak → grafik angka. **Foto/footage**: aset user dulu;
generate satu resep gaya ("tanpa teks, tanpa logo"), rasio sama, fps disamakan; internet hanya
user meminta+menyetujui, catat lisensi.

## SFX, CapCut, export, batas

**SFX disintesis `scripts/sfx.py`** (tanpa lisensi; model suara ucapan bukan pengganti),
ditawarkan di rancangan, mengikuti kejadian visual (`bakar`, `hantam`, `pop`, `whoosh-pendek`,
`tik`, `glitch`, `ding`, `naik`, `swell`, `bip`/`flatline`). Tak semua gerak berbunyi, caption per
kata tidak; `t` detik kejadian; **±8–12 dB di bawah suara**, keras di jeda, diukur `sfx.py ukur`.
`campur` → `sfx.wav` pratinjau sinkron → `--gabung` `audio-akhir.wav` MP4; grafis bergeser, cue
ikut.

**CapCut desktop**: overlay wajah dari komponen CapCut agar tetap bisa diedit (teks katalog, PNG
transparan + keyframe, zoom keyframe klip, caption teks, SFX per bunyi), render hanya b-roll
penuh; skill **bang-capcut** terpisah. Jebakan: keyframe **waktu sumber** (potongan orang
`matting.flag 3` dari tengah file = `source.start + waktu lokal`); awal klip kelipatan `1/fps`.

**Export MP4 hanya diminta**: `export-frames.mjs` + ffmpeg, audio sumber potong/`audio-akhir.wav`.
Video harus bisa di-seek (`file://`/`serve.py` ber-Range; server biasa seek ke 0). fps frame =
fps sumber; dari folder berpuppeteer; ukuran `OPENER.W/H`; `SCALE=0.5` cepat, final `1`; tanpa
ffmpeg rekam layar bisa drop frame.

**Batas disebutkan di awal**: objek belakang butuh torch+RVM GPL-3.0 dipasang user + kamera diam;
tanpa pelacakan wajah (zoom titik putar tetap); transkrip bisa salah nama/istilah; export panjang
mahal (1 menit ≈ 1.800 frame); ini lapisan visual, perbaikan audio lewat ffmpeg/alat audio.

## Checklist sebelum menyerahkan

- [ ] Alat dicek, yang kurang disarankan pasang; batas mode disebutkan.
- [ ] Rancangan+transkrip disetujui sebelum HTML; koreksi masuk `WORDS`; jeda/salah ucap hanya dipotong pilihan user; transkrip mentah sudah dibaca.
- [ ] Pratinjau HTML diserahkan, server jalan dan dibuka tanpa diminta; MP4 hanya diminta.
- [ ] Kepadatan dihitung (penekanan 6–10, objek belakang 3–5 kamera diam, 3 bentuk caption, elemen baru 2–4 dtk) — tak ada kolom kosong.
- [ ] Caption frasa 3–5 kata, satu kata kunci, sans putih, tanpa kotak baris/glow/stroke, segaya penekanan, perlakuan dari tema beralasan, posisi dari ruang kosong, tak menutup mata/mulut/dagu, terbaca di bagian tersulit; portrait tanpa samping kepala kecuali reframe; landscape ±60 % + penekanan samping.
- [ ] Semua teks portrait di atas 75 % tinggi frame; grafik boleh lebar penuh. Judul beda gaya subtitle, kapitalisasi benar, tampil ≥ 1,5–2 dtk sebelum ganti adegan; tanpa label sudut/penomoran/garis/kaki/judul panel.
- [ ] B-roll buka-tutup wajah, jenis per kalimat spesifik, gaya render tema satu keluarga beralasan, batas kalimat utuh, jumlah dari isi, ≥ 4 dtk dan wajah antaranya ≥ 3 dtk, caption mati, gerak+kamera selesai ≈ 0,4 dtk sebelum potong, penanda terukur, tak menabrak caption/subjek — cek potret.
- [ ] Zoom awal kalimat 0,4–0,6 dtk diam sepanjang kalimat, tak tiap kalimat, tanpa napas/merayap/blur; light leak 3–4 bidang bergantian ±0,6–0,8 dtk potongan di puncak, pergantian bagian saja.
- [ ] Sisipan satu gagasan berubah mengikuti kata; objek belakang menyinggung siluet, tak terlihat sebelum masuk, pratinjau diperiksa; foto beranimasi objek terpisah, pelaku disebut hadir.
- [ ] Warna brand/rekaman/topik beralasan disebutkan; aksen caption=panel tak sekeluarga dinding, hanya yang dibicarakan; terang panel sepadan via potret.
- [ ] Klaim berangka berbukti bila bisa; asal gambar jelas disetujui. SFX mengikuti visual, ±8–12 dB terukur, sinkron. Audio export sinkron awal-tengah-akhir.

## Detail Files

- `talking-head-rancangan-transkrip.md` — format rancangan lengkap, tabel alat, membaca transkrip, memotong dan transkrip ulang. Buka saat menyusun rancangan/memotong.
- `talking-head-caption-teks.md` — area aman, posisi caption, portrait/landscape, bentuk caption, menu kata kunci, judul vs subtitle. Buka saat memilih gaya/posisi teks.
- `talking-head-zoom-light-leak.md` — zoom per kalimat, penyebab getar, resep light leak, kebersihan potongan. Buka saat menulis zoom/transisi.
- `talking-head-sisipan-objek.md` — sisipan motion graphic dan objek di belakang orang (RVM, siluet, alpha). Buka saat merancang keduanya.
- `talking-head-isi-broll.md` — jenis b-roll, foto beranimasi, menu gaya render, panel dan kamera. Buka saat memilih isi/gaya b-roll.
- `talking-head-warna-bukti.md` — sumber warna, terang panel, anti-slide, bukti tangkapan layar, sumber aset. Buka saat palet/bukti.
- `talking-head-sfx-capcut-export.md` — tabel SFX, CapCut desktop, export MP4 dan syarat seek. Buka saat SFX/CapCut/export.
