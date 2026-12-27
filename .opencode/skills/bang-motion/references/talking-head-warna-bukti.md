# Talking head — warna, terang panel, b-roll bukti, dan sumber aset

Detail dari `edit-talking-head.md`. Buka saat menentukan palet, menyamakan terang panel, membuat tangkapan layar bukti, atau memilih sumber foto/footage.

## Warna lahir dari rekaman, bukan dari kebiasaan

Tanpa arahan warna, AI cenderung kembali ke palet yang sama di setiap proyek — hasilnya semua video
terlihat seperti satu template, apa pun rekamannya. Karena itu starter sengaja **abu-abu netral**:
nilai bawaannya bukan untuk dipakai, dan tidak boleh diganti dengan warna favorit.

Urutan sumber warna:

1. **Brand dari user** — kalau ada, itu yang dipakai.
2. **Rekaman** — `scripts/palet-dari-rekaman.py`. Aksen diambil dari benda yang memang terlihat di
   frame, jadi grafisnya terasa satu dunia dengan orangnya.
3. **Topik** — bila skrip melaporkan tidak ada warna menonjol, **atau** warna yang ada sekeluarga
   dengan dinding. Pilih rona yang punya alasan dari isi pembicaraan (rona yang diasosiasikan dengan
   topiknya), **tulis alasannya di brief**, dan sebutkan ke user dalam satu kalimat.

**Aksen tidak boleh sekeluarga rona dengan dinding.** Teks penekanan dan caption paling sering tampil
di atas dinding; aksen biru di dinding biru-abu tidak terbaca walau kontras terangnya cukup. Skrip
sudah membuang kandidat yang dekat rona dinding; tetap periksa: jarak rona ≥ 60° dari dinding, atau
dinding netral (saturasi ≤ 2 %).

Aturan yang tidak ditawar:

- **Caption dan panel memakai rona aksen yang sama.** Apa pun perlakuan kata kuncinya (blok, isi,
  gradien, tepi), warnanya dibentuk dari aksen itu, bukan dari pasangan warna yang lain.
- **Jangan memakai warna proyek sebelumnya atau contoh di skill ini** sebagai titik awal. Dua video
  dengan rekaman berbeda semestinya keluar dengan palet berbeda.
- **Kulit bukan sumber aksen.** Rona wajah hampir selalu jingga kecokelatan; mengambil aksen dari
  situ membuat semua video jatuh ke warna yang sama.
- Aksen harus punya kontras minimal 3:1 terhadap latar panel (skrip sudah menyesuaikan terangnya
  tanpa mengubah rona).

## Terang panel disamakan dengan terang rekaman

Potongan ke b-roll terasa halus bila **tingkat terangnya sepadan** dengan rekaman. Rekaman yang
diambil di ruang terang lalu dipotong ke panel gelap membuat layar berkedip tiap potongan, dan mata
penonton harus menyesuaikan dua kali per b-roll. Jadi: rekaman terang → panel berlatar terang;
rekaman gelap → panel berlatar gelap. Periksa dengan memotret satu frame wajah dan satu frame
panel, lalu bandingkan berdampingan — bukan dengan menebak dari kode warna.

Konsekuensinya, **palet panel dipisahkan dari palet caption**. Caption hidup di atas rekaman
(perlu teks terang + bayangan), panel hidup di atas latarnya sendiri. Simpan dua kelompok token
yang berbeda dan jangan memakai token caption di dalam panel.

Susunan yang terbukti untuk panel terang:

| Peran | Dipakai untuk |
|---|---|
| Latar | dari warna netral latar rekaman (dinding/ruangan), dibuat sangat terang atau sangat gelap; satu bidang rata, boleh berserat halus |
| Tinta | angka besar, garis bentuk, tanda silang — kontras tinggi terhadap latar |
| Tinta samar | rangka/bayangan bentuk, bagian yang sudah habis terpakai |
| Aksen | **hanya bagian yang sedang dibicarakan** — satu warna, hemat |

Aturan warna yang penting: aksen bukan hiasan. Kalau semua bentuk diberi aksen, tidak ada lagi yang
menonjol. Yang menjadi subjek kalimat diberi aksen; sisanya tinta atau rangka saja. Semua nilainya
tetap **token**, bukan kode warna yang ditulis langsung di tiap bentuk.

## Yang membuat panel terasa seperti slide presentasi

Panel bisa bagus tapi tetap salah rasa. Tanda-tandanya, dan semuanya **dilarang**:

- **Label di sudut atas** (kata kunci kecil, huruf kapital, "DATA", "FAKTA") — ini kepala slide.
- **Penomoran bab** ("01", "STEP 1", "BAGIAN 2") — video pendek tidak punya bab.
- **Garis pembingkai** di bawah judul atau di atas baris kaki — itu tata letak halaman cetak.
- **Baris kaki** yang tetap di dasar frame sepanjang panel.
- **Judul panel** yang mengulang apa yang sedang diucapkan — suaranya sudah mengatakannya.

Penggantinya: **grafiknya sendiri yang jadi judul.** Angka dibuat sebesar sepertiga tinggi frame,
label pendek ditaruh menempel pada bentuk yang dijelaskan (bukan di tepi frame), dan kata penting
di dalam label ditandai dengan **sapuan aksen di bawah kata**, bukan dengan kotak label.

Keterangan sumber adalah pengecualian yang sempit: ia boleh muncul, tapi **menempel tepat di bawah
kartu tangkapan layar** seperti keterangan foto, berukuran kecil dan samar — bukan baris kaki yang
melayang di dasar frame.

## B-roll bukti: tangkapan layar sumber aslinya

Kalau kalimatnya mengutip data, survei, berita, atau harga, **carikan halaman sumbernya dan
tampilkan tangkapan layarnya** — sama seperti explainer jurnalistik. Ini yang membuat klaim terasa
punya dasar, dan penonton bisa memeriksa sendiri.

Cara yang terbukti:

1. Cari halaman sumbernya, pastikan isinya memang memuat angka yang disebut.
2. Ambil tangkapan layar halaman dengan peramban tanpa tampilan (puppeteer): viewport tinggi
   (mis. 1280×1700, skala 1,4), tunggu halaman tenang beberapa detik, lalu potret.
3. **Jangan memotong hanya judulnya.** Sertakan isi halaman di bawahnya — foto, badan artikel,
   sub-judul — walau tidak semuanya terbaca. Halaman yang terlihat utuh jauh lebih meyakinkan
   daripada potongan judul saja.
4. Tampilkan sebagai kartu di tengah frame. Kalau isinya sudah muat di kartu, **jangan digulir** —
   menggulir ke atas justru menyembunyikan judul dan nama situsnya, padahal itu yang membuat sumbernya
   dipercaya. Cukup dorongan skala halus (0,985 → 1,0) supaya kartunya tidak terasa mati.
5. **Sorot baris yang memuat angkanya** dengan blok warna aksen. Posisi barisnya **diukur dari
   gambarnya**, bukan ditebak: cari baris teks lewat kepadatan piksel gelap per baris, lalu pakai
   persentasenya. Menebak hampir selalu meleset satu baris, dan yang tersorot jadi kalimat lain.
6. Beri label sumber kecil di bawah kartu (nama situsnya). Sebutkan juga ke user sumber yang dipakai
   supaya bisa dia periksa.

Batasnya tetap: jangan menampilkan halaman berbayar/di balik login, jangan memakai materi brand lain
sebagai hiasan, dan kalau user tidak mau sumbernya tampil, ganti dengan grafik angka biasa.

## Sumber foto dan footage

1. **Aset milik user** — paling aman, minta dulu.
2. **Digenerate** lewat MCP gambar atau video bila tersedia (panduan foto ada di `opener-konsep.md`).
   Untuk b-roll satu video, tulis **satu resep gaya** dan pakai untuk semua gambar dan klip: sudut
   pandang, palet, jenis render, pencahayaan, plus larangan "tanpa teks, tanpa logo". Tanpa itu tiap
   gambar datang dari dunia yang berbeda. Rasio disamakan dengan videonya. Klip video hasil generate
   dipotong seperlunya dan fps-nya disamakan dengan sumber sebelum dipakai.
3. **Diambil dari internet** — hanya bila user memintanya dan menyetujui sumbernya; catat sumber
   dan lisensinya di catatan proyek. Jangan menyertakan logo atau materi brand pihak lain tanpa
   izin, dan jangan memakai wajah orang lain tanpa alasan yang jelas.

Grafis buatan sendiri (kartu, angka, bentuk dalam gaya render yang dipilih) sering lebih cocok
daripada foto tempelan — lihat menu gaya render di `talking-head-isi-broll.md`.
