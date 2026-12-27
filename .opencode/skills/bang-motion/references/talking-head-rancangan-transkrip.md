# Talking head — rancangan, alat, transkrip, dan pemotongan

Detail dari `edit-talking-head.md`. Buka saat menyusun rancangan untuk user, memeriksa alat, membaca transkrip mentah mencari bagian yang tidak nyambung, atau memotong salah ucap/jeda.

## Format rancangan yang dikirim ke user

Satu pesan, berisi:

- **Jeda: dipotong atau dibiarkan?** Sebutkan berapa jeda yang akan dipotong dan totalnya, serta jeda
  mana yang terdengar **disengaja** (jeda dramatis, jeda sebelum kalimat penting, ritme bicara yang
  pelan). Jeda tidak dipotong otomatis: ada pembicara yang sengaja memberi jeda supaya perpindahan
  antaradegan tidak terasa cepat. Bila user tidak menjawab, jangan potong jeda yang disengaja.
- **Rekomendasi bagian yang dibuang** (hasil membaca transkrip, langkah 2), bila ada: tabel bernomor
  berisi waktu, teks yang dibuang, alasannya, dan **bunyi kalimat sesudah dipotong**. User memilih sendiri: buang semua,
  buang nomor tertentu, atau **biarkan utuh**. Tidak ada yang dipotong sebelum user memilih.
  Bila tidak ada yang janggal, tulis satu kalimat: "Transkrip sudah runtut, tidak ada yang saya sarankan
  dibuang." Bagian yang meragukan tapi tidak cukup kuat untuk dibuang disebutkan terpisah sebagai
  "tolong dengarkan bagian ini", bukan sebagai rekomendasi.
- **Transkrip lengkap per kalimat, dengan waktunya**, siap dikoreksi. Kalimat yang direkomendasikan
  dibuang ditandai di transkrip, supaya user melihatnya dalam konteks. Tandai kata yang meragukan
  (nama, istilah, angka) supaya user tahu mana yang perlu dicek. Minta user membalas dengan
  perbaikan, bukan menulis ulang semuanya.
- **Peta per kalimat**: kalimat → perlakuan (wajah / zoom / teks penekanan / b-roll: jenisnya
  — motion graphic, teks saja, foto, footage, bukti — dan isinya) → kata kunci yang ditonjolkan.
- **Posisi caption** yang dipilih dan alasannya dari frame.
- **Sisipan motion graphic** bila dipakai: gagasan mana yang mendapatnya, letaknya, dan keadaan apa saja
  yang berubah mengikuti kalimat.
- **Pembagian wajah dan b-roll**: rentang mana yang b-roll, rentang mana yang wajah, dan alasannya dari
  jenis bagian ucapan (bukan kuota). Bila memakai foto beranimasi, perkiraan jumlah gambar.
- **Palet** dan asalnya (brand / rekaman / topik), perlakuan kata kunci caption, dan **gaya render
  b-roll** — masing-masing dengan alasannya.
- **Sumber data** yang akan ditampilkan, bila ada klaim berangka — dengan tautannya.
- **Efek suara**: ditawarkan satu baris ("SFX di transisi, judul, dan objek yang masuk — ya/tidak?").
  Bila user meminta atau menyetujui, cue disusun bersama grafis (lihat `talking-head-sfx-capcut-export.md`).
- Satu kalimat penutup: tanyakan apakah rancangan dan transkripnya sudah sesuai.

Setelah user membalas: potong bagian yang dipilih (langkah 3), transkrip ulang dari berkas hasil
potong, lalu terapkan koreksi transkrip ke `WORDS` **sebelum** menyusun apa pun. Waktu di rancangan
disesuaikan ke berkas hasil potong; peta per kalimatnya tetap.

## Alur kerja — urutannya menentukan

**0. Cek alat di awal percakapan.** Mode ini butuh alat di luar browser. Periksa sekaligus, lalu
sampaikan yang belum ada dalam satu pesan, beserta perintah pasangnya:

| Alat | Untuk | Cek | Pasang (Windows / macOS) |
|---|---|---|---|
| Python 3 | semua skrip | `python --version` | `winget install Python.Python.3.12` / `brew install python` |
| ffmpeg | potong jeda, potret, gabung audio | `ffmpeg -version` | `winget install Gyan.FFmpeg` / `brew install ffmpeg` |
| Whisper | transkrip per kata | `whisper --help` | `pip install -U openai-whisper` |
| torch + torchvision | objek di belakang orang (RVM) | `python -c "import torch"` | ikut terpasang bersama Whisper; model RVM diunduh otomatis sekali |
| Pillow | palet dari rekaman, lembar kontak | `python -c "import PIL"` | `pip install pillow` |
| Node + puppeteer | potret verifikasi, render MP4 | `node -v` | `winget install OpenJS.NodeJS` / `brew install node`, lalu `npm i puppeteer` di folder kerja |

Sarankan pemasangan **sebelum** mulai, karena tanpa alat-alat ini hasilnya tidak bisa sesuai:
tanpa Whisper caption tidak punya waktu per kata, tanpa ffmpeg jeda tidak bisa dipotong. Kalau user
tidak mau memasang, jelaskan jalur pengganti (naskah dari user + penyetelan manual, pratinjau HTML
tanpa MP4) dan konsekuensinya dalam satu kalimat.

**1. Periksa sumbernya dulu.** `ffprobe` untuk durasi, ukuran, fps, dan ada-tidaknya audio. Lalu
ambil 5–8 potret (`ffmpeg -ss … -frames:v 1`) dan **lihat**: subjek ada di sisi mana, seberapa
besar di frame, area mana yang kosong sepanjang durasi. Peta ruang kosong itu yang menentukan di
mana grafis boleh ditaruh.

**1b. Turunkan warnanya dari rekaman** (kecuali user memberi brand):

```
python scripts/palet-dari-rekaman.py sumber.mp4
```

Skrip mengukur terang **ruangan** (dari latar, bukan seluruh frame — baju gelap tidak ikut
menyeret), mengambil warna netral latar sebagai dasar panel, dan mencari warna menonjol yang
benar-benar ada di frame (baju, properti, dinding) dengan **kulit dikecualikan**. Keluarannya
potongan `:root` siap tempel untuk caption dan panel sekaligus, dengan rona yang sama. Lihat
`talking-head-warna-bukti.md`.

**2. Baca seluruh transkrip dan cari bagian yang tidak nyambung.** Ini pekerjaan **membaca**, bukan
pencocokan pola: AI membaca transkrip rekaman mentah dari awal sampai akhir, lalu menilai tiap potongan
ucapan terhadap potongan sebelum dan sesudahnya — apakah alurnya tetap masuk akal kalau didengar
penonton.

Siapkan transkripnya dengan:

```
python scripts/potong-ulang.py rekaman-mentah.mp4
```

Skrip ini memecah audio di setiap jeda dan mentranskrip tiap potongan ucapan sendiri-sendiri, lalu
mencetak transkrip **bernomor per potongan dengan waktunya** (`ulang-transkrip.txt`; waktu per kata di
`ulang-transkrip.json`). Pemecahan ini penting: Whisper yang membaca rekaman utuh **melebur
pengulangan dan awal yang gagal**, sehingga bagian yang salah tidak terlihat di transkripnya. Skrip juga
mencetak beberapa **petunjuk mekanis** (awal kalimat yang terulang, kata pengisi, kata yang meregang
tidak wajar) — petunjuk itu hanya bahan untuk diperiksa sambil membaca, bukan rekomendasi.

Yang dicari saat membaca:

| Tanda | Contoh bentuk |
|---|---|
| Kalimat terputus, tidak selesai | kalimat berhenti di tengah, lalu kalimat berikutnya memulai gagasan lain |
| Salah sebut lalu dikoreksi | kata/angka diucapkan, lalu diganti: "tiga... eh, empat" |
| Diulang karena salah | kalimat atau awal kalimat yang sama diucapkan lagi dengan versi yang lebih rapi |
| Tidak nyambung dengan sekitarnya | kata atau kalimat yang tidak punya hubungan dengan kalimat sebelum dan sesudahnya |
| Ucapan di luar isi | "bentar", "ulang ya", "tadi sampai mana", bicara ke orang di balik kamera |
| Pengisi yang mengganggu | "eh", "em" panjang yang memutus kalimat |

Aturannya:

- **Tidak mengarang kesalahan.** Rekaman yang sudah runtut menghasilkan **nol rekomendasi**, dan itu
  hasil yang benar. Bahasa santai, pengulangan untuk penekanan ("penting, penting banget"), dan gaya
  bicara khas pembicara **bukan** kesalahan.
- **Kalau ragu, biarkan.** Bagian yang meragukan masuk daftar "tolong dengarkan", bukan rekomendasi buang.
- **Tiap rekomendasi menunjukkan hasilnya:** tulis bunyi kalimat sesudah bagian itu dibuang. Kalau
  hasilnya tidak runtut, rekomendasinya salah — sesuaikan rentangnya.
- **Yang disimpan biasanya versi terakhir** bila ada pengulangan: orang mengulang karena versi
  sebelumnya salah.
- **User yang memutuskan**: buang semua, sebagian, atau biarkan utuh.
- Rentang potong diambil dari waktu per kata: dari awal kata pertama yang dibuang sampai awal kata
  pertama yang disimpan sesudahnya, masing-masing dikurangi ±0,05 detik.
- Batas yang perlu disebutkan: transkrip bisa salah dengar. Kata yang terbaca aneh bisa jadi ucapannya
  benar tapi transkripnya keliru — dalam hal itu yang dikoreksi transkripnya, bukan videonya.

**3. Potong yang dipilih user — salah ucap dan/atau jeda**, sebelum menyentuh grafis:

```
python scripts/potong-ulang.py rekaman-mentah.mp4 --rentang "12.35-14.10,31.80-32.45"   (rentang yang disetujui user)
python scripts/potong-jeda.py rekaman-mentah.mp4 sumber-potong.mp4 --buang buang.json               (jeda + salah ucap)
python scripts/potong-jeda.py rekaman-mentah.mp4 sumber-potong.mp4 --buang buang.json --tanpa-jeda  (salah ucap saja)
```

Lewati langkah pertama bila user memilih utuh atau tidak ada rekomendasi. Bila user tidak ingin apa pun
dipotong, pakai rekaman mentah apa adanya sebagai sumber, dan waktu per kata diambil dari
`ulang-transkrip.json` (sudah berwaktu rekaman mentah) — tidak perlu transkrip ulang.

`potong-jeda.py` memotong senyap dan rentang yang dipilih pada video **dan** audio dalam satu kali
render, menghasilkan `sumber-potong.mp4`. Kalau pemotongan dilakukan belakangan, seluruh caption dan
grafis ikut bergeser.

**3b. Transkrip dari berkas hasil potong** (bukan dari rekaman mentah, karena waktunya sudah final):

```
whisper sumber-potong.mp4 --model small --language id --word_timestamps True --output_format json
python scripts/kata-dari-transkrip.py sumber-potong.json --kunci "kata,kunci" > kata.js
```

Hasilnya daftar `WORDS` (waktu per kata) plus daftar **titik awal frasa** — itulah kandidat
perpindahan kamera. Model kecil lebih cepat tapi lebih sering salah pada nama dan istilah;
periksa hasilnya sebelum dipakai jadi caption.

Catatan yang menghemat waktu:

- Periksa dulu model apa yang **sudah** ada di mesin (biasanya tersimpan di cache whisper);
  mengunduh model bisa jauh lebih lama daripada mentranskrip. Model menengah sudah cukup untuk
  caption; klip 20 detik selesai dalam hitungan puluhan detik di CPU.
- Keluaran skrip dipaksa UTF-8 karena konsol Windows sering bukan UTF-8 — kalau tidak, hasilnya
  rusak saat dialihkan ke berkas.
- **Jangan berasumsi ada alat transkrip di MCP.** Layanan video yang tersedia di sesi biasanya
  menyediakan analisis adegan, sulih suara, atau restyle — bukan teks berwaktu per kata. Periksa
  dulu; kalau memang tidak ada, pakai alat lokal atau naskah dari user.
- Tanpa alat transkrip sama sekali: minta naskahnya ke user, ambil batas frasa dari
  `silencedetect`, lalu setel manual.

**4. Buat peta ketukan sebelum menulis kode**, lalu **kirim sebagai rancangan dan tunggu
persetujuan** (lihat "Tiga gerbang" di `edit-talking-head.md`). Satu tabel: frasa → kata kunci → visual.
**Tidak semua frasa dapat grafis.** Kepadatan yang enak ditonton: satu elemen baru tiap 2–4 detik;
sisanya biarkan wajah yang bicara. Kalau semuanya diberi grafis, videonya jadi ramai dan lelah.

**5. Susun di starter**, urutan: video dasar → b-roll (mendaftarkan rentangnya) → zoom halus di awal
kalimat yang ditekankan → caption paling akhir (supaya tahu rentang b-roll yang harus dilewati).
