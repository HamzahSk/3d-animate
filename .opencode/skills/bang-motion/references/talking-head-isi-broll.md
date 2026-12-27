# Talking head — isi dan gaya b-roll

Detail dari `edit-talking-head.md`. Buka saat memilih jenis b-roll per kalimat, merancang foto beranimasi, atau memilih gaya render motion graphic.

## Isi b-roll: jenisnya dipilih per kalimat

B-roll tidak harus motion graphic. Jenisnya dipilih dari **apa yang dikatakan kalimat itu**, dan satu
video boleh memakai beberapa jenis selama gaya visualnya satu keluarga:

| Jenis | Kapan cocok | Catatan |
|---|---|---|
| **Motion graphic** | angka, perbandingan, proses, urutan — hal yang harus *dijelaskan* | bergerak mengikuti kata: angka naik saat disebut, bentuk berubah saat kata kerjanya jatuh. Gaya render dipilih dari menu di bawah |
| **Teks saja** | kalimat pukulan, penegasan, kutipan pendek — hal yang harus *dirasakan* | latar polos dari palet proyek, kata muncul satu per satu tepat pada waktu ucapannya; satu kata atau frasa pendek per ketukan, besar dan di tengah. Pergantian latar antarkata boleh dipakai sebagai ritme, hemat |
| **Foto** | benda, tempat, orang, suasana yang perlu terlihat nyata | satu foto dengan gerak pelan, atau beberapa foto yang **masuk bertahap** membentuk susunan sambil kata-kata muncul di atasnya |
| **Footage video** | tindakan, suasana, detail yang hidup (tangan bekerja, jalanan, close-up) | klip diikat ke timeline dengan `clip()`; boleh diberi teks atau elemen grafis di atasnya. Dari user, digenerate lewat MCP video bila tersedia, atau stok berlisensi |
| **Bukti sumber** | klaim berangka, kutipan berita/data | tangkapan layar halaman aslinya (`talking-head-warna-bukti.md`) |
| **Foto beranimasi** | penjelasan atau cerita panjang yang butuh banyak benda, tempat, dan kejadian konkret | rangkaian adegan foto yang digerakkan dari dalam, terasa seperti video — hanya bila ada pembuat gambar (lihat bagian di bawah) |

Aturannya:

- Pilih dari makna kalimat, **bukan** memakai jenis yang sama untuk semua b-roll.
- Foto dan footage harus **cocok spesifik dengan kalimatnya**. Stok generik yang cuma "berhubungan"
  lebih buruk daripada teks saja.
- Semua jenis tetap tunduk pada batas kalimat utuh, jeda sebelum potongan, dan caption mati selama
  b-roll. Pada b-roll teks saja, teks b-roll itulah pengganti caption — jangan ditumpuk dua.
- Foto dan footage dalam satu video diperlakukan sama (warna, kontras, saturasi disamakan) supaya
  tidak terasa dari dunia yang berbeda.

### Foto beranimasi: rangkaian adegan yang terasa seperti video

Untuk bagian ucapan yang panjang dan konkret — proses di dalam tubuh, kejadian di sebuah tempat,
sebab lalu akibat — b-roll bisa berupa **rangkaian adegan foto** yang masing-masing digerakkan dari
dalam, sehingga hasilnya terasa seperti footage, bukan slide. Ini berbeda dari explainer panggung:
tidak ada satu dunia yang dijelajahi kamera ke kiri dan kanan; tiap adegan adalah **satu foto penuh
layar** dengan gerak di dalamnya, dan adegan berganti dengan potongan.

**Hanya bila ada pembuat gambar** (MCP gambar seperti Higgsfield, atau alat lain yang tersambung) atau
user menyediakan asetnya. Tanpa itu jangan dipaksakan — pakai jenis b-roll lain.

**Intinya adalah objek terpisah yang dianimasikan**, bukan gerak kamera. Satu adegan tidak dibuat
sebagai satu foto utuh lalu di-zoom atau digoyang; adegan **dirakit** dari latar kosong dan objek-objek
yang dibuat terpisah, latarnya dihapus, lalu masing-masing digerakkan sesuai aksinya. Contoh: untuk
"jalanan macet", buat latar jalan kosong, tiga mobil terpisah yang latarnya dihapus lalu dianimasikan
melaju dengan kecepatan berbeda, dan asap knalpot sebagai gambar terpisah bila perlu. Dorongan kamera
atau goyangan hanya pelengkap.

Susunan satu adegan:

- **Latar kosong**: tempat atau suasana **tanpa** objek utamanya, rasio sama dengan video.
- **Objek utama sebagai gambar terpisah**, latarnya dihapus: orang, kendaraan, hewan, benda — tiap
  objek satu gambar, supaya bisa bergerak sendiri-sendiri. Objek yang sama boleh dipakai berulang
  (dicerminkan, beda ukuran) untuk kerumunan atau barisan.
- **Gerak sesuai aksinya**: berjalan masuk dari tepi (geser + ayunan kecil), terbang melintas,
  jatuh, dituang, muncul dari balik objek lain, digantikan objek lain di posisi yang sama.
- **Efek juga objek**: peluru, asap, partikel, ikon (hati, suka, notifikasi) dibuat sebagai gambar
  terpisah yang latarnya dihapus, lalu diperbanyak dan digerakkan.
- **Entitas yang disebut kalimat tampil**: bila kalimat menyebut pelaku ("bot", "robot", "penjual",
  "pemerintah"), pelaku itu hadir sebagai objek di adegan — bukan hanya sebagai label teks.
- **Perubahan keadaan**: dua atau tiga gambar benda yang sama dalam keadaan berbeda (utuh → rusak,
  segar → layu, kosong → penuh), disilangkan pelan sehingga terbaca sebagai benda yang berubah.
- **Kamera**: dorongan pelan atau pindah ukuran shot ke benda yang sedang disebut; lapisan depan dan
  latar boleh bergeser dengan kecepatan berbeda.
- **Grafis di atasnya** bila kalimat membutuhkannya: penanda tempat, angka yang naik, label singkat,
  tanda silang — dalam gaya caption proyek.

Rangkaian adegan:

- Adegan berganti tiap **1,5–3 detik** mengikuti kalimat, tetapi **rentang b-roll-nya panjang** —
  banyak kalimat tanpa kembali ke wajah.
- Adegan disambung oleh **benda yang sama** (estafet benda): benda yang ada di akhir satu adegan muncul
  lagi di adegan berikutnya, atau pindah dari satu tempat ke tempat lain. Potongannya terasa seperti
  kelanjutan, bukan pergantian slide.
- **Masuk dari wajah**: benda pertama muncul di depan pembicara dan membesar sampai mengisi frame, lalu
  menjadi adegan pertama. **Kembali ke wajah** di titik balik atau penutup dengan potongan bersih.
- **Satu resep gaya untuk semua gambar** (sudut pandang, cahaya, palet, tingkat realisme), dan benda
  atau tokoh yang muncul berulang dibuat dari gambar acuan yang sama supaya identitasnya konsisten.
- Orang di dalam foto ditampilkan apa adanya, **tanpa tempelan dekoratif** — gaya tetap netral kecuali
  user meminta gaya tertentu.

Rencanakan jumlah gambarnya di rancangan (latar kosong + objek terpisah + efek + keadaan) beserta
penghapusan latarnya, karena setiap gambar memakai kredit pembuat gambar. Sebutkan perkiraannya ke
user sebelum membuat. Pembuat gambar sering membatasi jumlah permintaan bersamaan — kirim bergelombang
(±5 sekaligus) dan kirim ulang yang tertolak.

### Gaya render motion graphic: dipilih dari tema, bukan garis bawaan

Untuk b-roll jenis motion graphic, skill ini punya banyak gaya render; pakai **salah satunya**, dipilih dari topik
dan suasana rekaman, lalu ditulis beserta alasannya di rancangan. **Tidak ada gaya bawaan.** Kalau
semua video keluar sebagai garis kontur, itu tanda gaya tidak dipilih, hanya diambil yang paling mudah.

| Gaya | Rujukan | Terasa | Cocok untuk |
|---|---|---|---|
| Flat berisi (bidang warna penuh, tanpa kontur) | `techniques.md` §7e | bersih, cepat terbaca | data, tips, edukasi |
| Clay / lembut membulat | `techniques.md` §7e | ramah, hangat | gaya hidup, anak, makanan |
| Glossy / kaca | `techniques.md` §7e | modern, premium | teknologi, produk, keuangan |
| Isometrik | `techniques.md` §7e | sistematis, "cara kerja" | proses, alur, infrastruktur |
| Jurnalisme / kartu data | `explainer.md` + `starter-explainer-jurnalisme.html` | serius, bisa dipercaya | berita, statistik, isu publik |
| Katalog / tempel foto | `explainer.md` + `starter-explainer-katalog.html` | nyata, konkret | produk, perbandingan barang |
| Kartun / karakter | `explainer.md`, `kartun-panggung.md` | ringan, bercerita | cerita, analogi, humor |
| Sketsa tangan | `explainer.md` + `starter-explainer-sketsa.html` | personal, sedang berpikir | penjelasan konsep, opini |

Aturannya:

- **Satu keluarga gaya per video.** Semua panel b-roll dalam satu video memakai gaya yang sama;
  yang berganti isinya, bukan gayanya.
- Gaya b-roll dan gaya caption harus **terasa satu dunia** (rona aksen sama, kepadatan sama).
- Gaya berisi (flat, clay, glossy, isometrik) memakai **bidang terisi** sebagai bentuk utama; kontur
  hanya pelengkap. Jangan diam-diam kembali ke garis karena lebih mudah digambar.
- Hukum panel yang lain tetap berlaku di gaya apa pun: terang panel mengikuti rekaman, aksen hanya
  untuk yang sedang dibicarakan, tanpa label sudut/baris kaki, gerak berhenti sebelum potongan.

### Menyusun panel motion graphic

- Satu panel = satu gagasan. Bangun dari elemen yang **berubah**, bukan ilustrasi statis.
- Caption mati selama b-roll, jadi panel memakai lebar penuh; label pendek di dalam panel (2–3 kata)
  menggantikan caption.

### Kamera di dalam b-roll: wajib hidup

Aturan zoom pendek-lalu-diam **hanya berlaku untuk lapisan video rekaman**. Panel b-roll adalah
grafis: kameranya boleh terus bergerak sepanjang panel, dan panel yang kameranya diam terasa seperti
slide. Setiap panel
b-roll punya gerak kamera sendiri, dipilih dari:

- **Dorongan pelan** sepanjang panel (skala ±1,00 → 1,06) sebagai dasar minimal;
- **Pindah ukuran shot ke elemen yang sedang disebut** (`techniques.md` §3b): mulai lebar, lalu
  mendekat ke angka atau benda saat katanya jatuh;
- **Geser mengikuti urutan**: elemen yang muncul satu per satu diikuti kamera, bukan semuanya sudah
  terlihat di satu bidang tetap;
- **Paralaks**: latar, bidang tengah, dan elemen depan bergerak dengan kecepatan berbeda.

Kamera ikut hukum jeda cerna: geraknya **selesai bersama keadaan akhir panel**, lalu diam sampai
potongan. Kamera dipasang pada wadah isi panel (rig panel), bukan pada lapisan video.
