# Talking head — sisipan motion graphic dan objek di belakang orang

Detail dari `edit-talking-head.md`. Buka saat merancang sisipan di atas rekaman atau objek di belakang orang (potongan orang RVM).

## Sisipan motion graphic di atas rekaman

Selain b-roll (menggantikan rekaman) dan objek di belakang orang (tertutup kepala dan bahu), penjelasan
bisa diperkuat dengan **grafis kecil yang hidup di atas rekaman** sementara wajah tetap terlihat. Ini
opsi tambahan: cocok untuk video yang sebagian besar di wajah, atau untuk gagasan yang terlalu kecil
untuk b-roll tetapi terlalu penting untuk dibiarkan hanya di caption.

### Letaknya dipilih dari frame

Letaknya diputuskan dari peta ruang kosong, bukan dipatok:

| Letak | Kapan cocok |
|---|---|
| Di atas kepala | video portrait — ruang antara tepi atas dan ubun-ubun biasanya paling lega |
| Di samping kepala | video landscape, atau portrait yang di-reframe sehingga ada sisi kosong |
| Di bawah wajah (di atas dada) | bila caption ditaruh di tempat lain dan area dada tenang |
| Membingkai seluruh frame | bingkai kamera, jendela aplikasi, atau layar yang mengelilingi orangnya |
| Di belakang orang | bila kamera diam — memakai potongan orang (lihat "Objek di belakang orang") |

Syaratnya sama dengan teks: tidak menutup mata dan mulut, di dalam area aman (portrait: juga beri jarak
dari tepi atas, karena bagian itu dipakai tab aplikasi), dan tidak bertabrakan dengan caption.

### Yang membuatnya bekerja: keadaannya berubah mengikuti kalimat

Sisipan bukan kartu diam yang diganti tiap kalimat. **Satu sisipan bertahan sepanjang satu gagasan**
(sering beberapa kalimat), dan **keadaannya berubah tepat saat kata yang bersangkutan diucapkan**. Pola
perubahan yang bisa dipilih:

- daftar yang dicentang satu per satu saat tiap butirnya disebut;
- bar atau angka yang bertambah, dua bar yang dibandingkan lalu setara atau salah satunya menang;
- grafik garis yang tergambar, penghitung yang naik, bintang atau skor yang terisi;
- dua pilihan berhadapan ("A vs B"), lalu penandanya berubah (silang, tambah, sama dengan);
- ikon atau benda yang muncul berurutan sesuai sebutan;
- tombol atau status yang berubah (belum → sudah, kosong → terisi), boleh dengan kursor yang menekannya;
- proses yang berjalan (memuat, mencari, merekam) sampai selesai.

Penanda kecil (satu kata di sudut sisipan) boleh ditempel untuk penegasan, hemat. Saat gagasan berganti,
sisipan lama keluar dan yang baru masuk — masuk dan keluarnya singkat.

### Gaya

- **Gaya dirancang untuk proyek ini**: dari palet proyek dan menu gaya render motion graphic di skill ini,
  atau rancangan sendiri yang cocok dengan temanya. Jangan menyalin bentuk kartu, warna, atau stiker dari
  video yang dijadikan contoh.
- **Teks di dalam sisipan adalah judul/label**, bukan subtitle: memakai gaya judul dan kapitalisasi judul.
- Caption tetap berjalan seperti biasa; sisipan tidak menggantikannya, kecuali isinya sama persis
  dengan frasa yang sedang diucapkan.
- Ukurannya cukup besar untuk terbaca di ponsel, tapi tidak lebih dominan dari wajah.

## Objek di belakang orang

Gambar atau teks diletakkan **di antara dinding dan orangnya**: kepala dan bahu menutupi sebagian
objek, sehingga objek terasa berada di ruangan, bukan ditempel di atas video. Dipakai untuk
mendukung apa yang sedang diucapkan — benda yang disebut, kata kunci yang besar.

### Susunan lapisan

1. Video utama
2. Objek (gambar ber-latar transparan atau teks), masuk dengan animasi
3. Potongan orang ber-alpha dari `scripts/pisah-subjek.py`, tampil hanya selama rentang objeknya
4. Caption dan teks lain tetap paling atas

Lapisan 1–3 berada **di dalam rig kamera yang sama**, supaya zoom atau pergeseran layar terbagi
menggerakkan ketiganya bersama — objek tetap "menempel" di dinding.

### Cara membuat potongan orang

```
python scripts/pisah-subjek.py sumber-potong.mp4 aset/subjek-1.webm --mulai 3.00 --durasi 2.20 --pratinjau cek.png
```

- Memakai Robust Video Matting (RVM) lewat torch hub. RVM berlisensi **GPL-3.0** dan tidak dibundel di
  skill ini; skrip memanggil model yang dipasang user sendiri. Sebutkan ini ke user saat pertama memakai.
- Jalankan **hanya pada rentang yang memakai objek**, bukan seluruh video — di CPU prosesnya sekitar
  8 fps untuk 720p. Skrip ikut memproses beberapa frame sebelum `--mulai` lalu membuangnya, karena RVM
  butuh pemanasan agar tepinya stabil.
- Keluarannya WebM VP9 ber-alpha, mulai tepat di `--mulai`, ukuran dan fps sama dengan sumber.
  Dipasang di timeline pada detik yang sama (`subjek(src, at, dur)` di starter).
- **Periksa `--pratinjau`** (potongan di atas latar magenta): rambut, tangan, kursi, mikrofon. RVM
  kadang menganggap kursi atau benda yang dipegang sebagai bagian orangnya.

### Aturan supaya efeknya meyakinkan

- **Objek harus bersinggungan dengan siluet.** Letakkan sehingga kepala atau bahu menutupi sebagian
  objeknya. Objek yang melayang jauh dari orang hanyalah tempelan biasa — tidak butuh teknik ini.
  Ukur siluetnya dari gambar `--pratinjau`, bukan ditebak.
- **Kamera harus diam.** Objek tidak ikut bergerak bila kamera goyang; teknik ini ditolak untuk
  rekaman handheld (periksa dari potret di beberapa detik: tepi dinding dan benda latar tidak bergeser).
- **Samakan objek dengan ruangan:** sedikit lembut bila latarnya lembut, terangnya diturunkan sedikit,
  bayangan tipis saja. Gambar hasil generate diminta dalam satu resep gaya, dengan arah cahaya yang
  sama dengan rekaman, lalu latarnya dihapus.
- **Masuk dari balik badan** terasa paling dalam: objek naik dari balik bahu, atau huruf tulisan
  besar naik dari bawah. Posisi awal yang "tersembunyi di balik bahu" tetap bisa menyembul di luar
  siluet — jadi objek **tidak terlihat sampai detik masuknya** (set opacity pada detik itu), jangan
  mengandalkan tertutup badan.
- **Tulisan besar di belakang kepala** menggantikan frasa caption yang sama pada rentangnya (daftarkan
  rentangnya supaya caption melewatinya); gayanya tetap gaya caption proyek, hanya lebih besar.
- **Bawaan, bukan tambahan.** Bila kamera diam, objek di belakang orang termasuk dalam rancangan sejak
  versi pertama — 3–5 momen per menit (judul bab, benda yang disebut, kelompok foto penghias),
  tiap momen sepanjang satu kalimat dan muncul di kata kuncinya. Video tanpa objek di belakang orang padahal kameranya diam adalah versi yang belum selesai.
- **Kelompok foto penghias:** 3–4 foto satu resep gaya sebagai persegi panjang membulat di belakang
  orang, masuk satu per satu di kata berurutan, sebagian tertutup kepala dan bahu (memang penghias),
  keluar berurutan tepat sebelum kata kunci berikutnya, lalu digantikan judul besar di posisi yang sama.
- **Kalimat perbandingan** ("bukan A, tapi B"): dua benda konkret di kiri dan kanan kepala dengan
  penanda yang berlawanan (silang pada A, centang atau pendar pada B), muncul tepat di kata masing-masing.
  Jangan diterjemahkan menjadi adegan motion graphic kecil di ruang kosong — itu terbaca sebagai
  miniatur yang tidak jelas.
- Objek keluar sebelum kalimat berikutnya atau sebelum b-roll penuh masuk.

### Batas yang perlu disadari

- Saat pratinjau diputar, dua video bisa berselisih satu frame dan terlihat sebagai garis tipis di tepi
  badan. Sinkron dipersempit untuk klip potongan orang, dan saat export tiap frame ditunggu sampai
  tepat, jadi MP4-nya presisi.
- WebM ber-alpha diputar di Chrome/Edge (dan puppeteer untuk export), **tidak di Safari**.

## Grafis yang besar dijadikan b-roll, bukan ditempel di atas wajah

Grafis **tidak bisa berada di belakang orangnya** tanpa versi potongan (PNG/alpha) dari user.
Maka aturannya:

- elemen kecil (chip, angka, garis penunjuk) boleh menempel di area kosong hasil pemeriksaan
  tahap 1 — di atas kepala, di sisi berlawanan arah pandang, atau di bawah;
- **apa pun yang lebih besar dari itu dijadikan b-roll penuh layar.** Menempelkan gambar besar di
  atas rekaman selalu menabrak wajah atau tangan;
- sepanjang video harus ada **beberapa bagian yang tidak menampilkan wajah**. Video yang isinya
  wajah terus dari awal sampai akhir terasa panjang walau captionnya rapi;
- bila b-roll butuh penanda (lingkaran pada bagian tertentu), ukur posisinya dari gambar itu
  sendiri, taruh di pembungkus yang sama, dan geser sedikit framenya ke arah yang sedang dibahas —
  penanda yang menempel di tepi frame terlihat seperti kesalahan.

## Buka dengan wajah, jangan langsung b-roll

Beberapa detik pertama dipakai penonton untuk tahu **siapa yang bicara**. Membuka video langsung
dengan grafik membuat suara terdengar seperti narasi tanpa pemilik. Biarkan satu sampai dua kalimat
pertama tampil di wajah, baru masuk b-roll. Penutup juga enak dikembalikan ke wajah, kecuali
kalimat terakhirnya memang butuh grafik.
