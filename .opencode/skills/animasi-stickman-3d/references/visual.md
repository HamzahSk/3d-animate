# Panduan visual

## Kamera (satuan: meter, karakter tinggi 2)
| Gerak | Kapan | Parameter |
|---|---|---|
| Low-angle push-in | hook, ketegangan | tinggi 0,7-1,2; jarak 5→3,5; FOV 55-65 |
| Medium depan | dialog | tinggi 1,5; jarak 4-5; FOV 45; drift ke samping 0,3 |
| Two-shot kedalaman | dua tokoh | satu dekat, satu 2-3 m di belakang |
| Close-up wajah | reaksi | jarak 2; FOV 40; 1-2 dtk |
| Macro insert | bukti kecil (celah, alat ukur) | tinggi 0,4; jarak 1,2; FOV 35; nyaris diam |
| Crane up / reveal | skala, taruhan | tinggi 2→15; FOV 60-70 |
| Fly-through cepat | pindah lokasi | 0,5-1 dtk, radial/motion blur |
| Vanishing point | rel/jembatan panjang | di tengah sumbu, garis bertemu di 45% tinggi layar |
| Drone samping/atas | klimaks | jauh 30-60, orbit pelan |
| Dutch tilt 3-8° | marah, kacau | hanya sesaat |

Ruang aman: kepala tokoh di 30-50% tinggi, caption 70%, area 12% bawah dan tepi kanan bebas dari hal penting (tertutup UI).

## Latar
Tiap set punya latar depan (kerikil, rel, pagar), tengah (tokoh, properti), dan jauh (mesa, tebing, langit berawan) dengan kabut atmosfer.

| Set | Warna dominan (diukur dari video) | Isi |
|---|---|---|
| Terowongan | #30243b #6d2432 #93605e | tebing merah gelap, mulut terowongan, lampu kereta, asap hitam, kaktus |
| Ngarai | #3351ad #5082d6 #de815f #94363a | tebing berlapis garis merah-oranye, jurang biru tanpa dasar, tiang jembatan |
| Lokasi kerja | #f28f42 #c8471c #4e2a27 | dinding oranye, rel, kerikil, bendera biru, kotak hijau |
| Jembatan | #6996e0 #89494e #22162b | dek kayu, rel gelap mengilap, lampu jalan, payung bergaris |
| Stasiun | #5d3334 #a57d64 #466fc2 | atap kaca melengkung, bata merah, jam, lantai kayu |
| Interior gerbong | #571a20 #be251d #111b44 | merah beludru, lampu gantung, jendela |
| Senja klimaks | #e1cfc5 #d04449 #90394d #e09676 | langit krem-pink, asap cokelat, lampu emas |

Ide set yang sama boleh diganti tema Indonesia (sawah, pelabuhan, pasar) selama kontras warnanya dipertahankan.

## Pencahayaan
| Suasana | Key | Fill | Tambahan |
|---|---|---|---|
| Siang gurun | matahari #fff0d8, 2.5, tinggi 45° samping-depan, bayangan tegas | langit #7fa8ff / tanah #c8471c, 1.1 | kabut tipis biru |
| Terowongan | redup #b08090, 0.8 | ungu #30243b | point light kuning di lampu kereta + glow |
| Panas ekstrem | #ffe2b0, 3.0 | oranye | rel emissive, uap/haze |
| Interior | point light hangat #ffc870 beberapa titik | biru gelap dari jendela | bloom pada lampu |
| Senja | rendah 10-15°, #ffb070 | #c8a0c0 | backlight, lampu menyala |

Karakter memakai material tanpa pencahayaan (selalu terang, mudah dibaca), hanya diberi bayangan kontak di lantai.

## Karakter
- Kepala bulat putih besar (±45% tinggi), badan kapsul berbaju, tangan dan kaki garis hitam tipis, outline tebal.
- Identitas = **satu topi khas + satu warna baju** per tokoh, konsisten sepanjang video. Protagonis warna dingin, bos warna mustard, saingan gelap.
- Ekspresi: netral, senyum licik, mata terpejam senang, kaget (mata bulat + keringat), marah (alis V, gigi), muak (mata setengah).
- Gerak: miring badan, squash-stretch 3-5%, ganti ekspresi seketika, bob halus. Selalu menghadap kamera (billboard).
- Efek marah: warna muka naik dari leher ke ungu dalam 0,5 dtk, lalu kepulan uap di dua sisi.

## Caption
Sans tebal (Libre Franklin / Montserrat 900), 62-72 px pada 1080x1920, putih, outline hitam 8-10 px, tengah, y ≈ 70%. 1-2 kata, ganti mengikuti suara (±0,3-0,6 dtk), huruf kapital normal, tanpa animasi besar.

## Efek pendukung
Percikan las, asap partikel, speed blur saat fly-through, rel "termal" magenta → oranye → kuning → putih, ledakan dengan awan oranye-cokelat di klimaks.

## Audio
Loudness referensi sekitar -17 LUFS dengan rentang sempit (LRA 3 LU), jadi suaranya padat dan rata. Untuk hasil sendiri: narator cepat dan jelas, musik jauh di bawah suara, SFX tiap aksi (gergaji, peluit, clickety-clack, uap, ledakan). Bagian SFX dan musik ini saran, bukan hasil mendengarkan referensi.
