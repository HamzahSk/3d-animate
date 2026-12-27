---
name: animasi-stickman-3d
description: Membuat video cerita/edukasi vertikal bergaya karakter 2D stickman di dunia 3D, kamera one-take yang terus bergerak, caption 1-2 kata, dirender dengan HyperFrames (HTML + Three.js). Gunakan skill ini setiap kali diminta membuat animasi, video TikTok/Reels/Shorts, storyboard, atau naskah bergaya "stickman 3D", "video cerita sejarah animasi", "seperti video referensi rel kereta", walau kata HyperFrames tidak disebut.
---

# Animasi Stickman 2D di Dunia 3D

## DNA gaya (jangan dilanggar)
1. 9:16, 30 fps, 45-75 detik.
2. Karakter **datar 2D** (outline tebal, tanpa shading) di dalam set **3D** berperspektif dan berpencahayaan. Kontras inilah ciri utamanya.
3. Kamera **tidak pernah diam**: push-in pelan, orbit, crane, fly-through.
4. Ganti lokasi lewat gerak kamera atau crossfade pendek 0,2-0,4 dtk, hampir tanpa hard cut.
5. Satu kalimat narasi = satu aksi visual. Kata yang diucapkan terlihat di layar.
6. Caption 1-2 kata di sekitar 70% tinggi layar.
7. Konsep abstrak dibuat fisik: panas = warna rel berubah, marah = muka ungu + uap, waktu = kalender + termometer, ukuran = jangka sorong, koin, kertas.

Buat karakter, nama, dan cerita **sendiri**. Referensi dipakai untuk teknik, bukan untuk menyalin karakter, naskah, atau watermark kreator lain.

## Alur kerja
1. **Naskah**: 140-170 kata (sekitar 2,4 kata/dtk) dengan struktur di bawah. Minta persetujuan user sebelum ke visual.
2. **Shot list**: tabel `waktu | narasi | lokasi | posisi kamera → target | FOV | aksi karakter | ekspresi | pencahayaan | transisi | SFX`. Satu shot 1,5-5 dtk. Semua kolom wajib diisi.
3. **Suara**: buat voice over dulu (`npx hyperframes tts`), lalu `npx hyperframes transcribe` untuk timestamp per kata. Waktu shot dan caption mengikuti suara.
4. **Bangun**: salin `assets/index.html`, isi `SHOTS`, `WORDS`, `DUR`, dan set.
5. **Cek**: `npx hyperframes lint` → `preview` → `render`. Cek frame di tiap pergantian shot: karakter tidak terpotong, tidak tertutup caption, kamera tidak menembus dinding.

## Struktur cerita
| Bagian | Porsi | Isi | Contoh pola di referensi |
|---|---|---|---|
| Hook | 0-3 dtk | aksi aneh yang sedang berlangsung, ancaman di latar | tokoh menggergaji rel saat kereta datang |
| Taruhan | 3-12 | konflik dan hadiah | dua perusahaan berlomba, pemenang dapat semuanya |
| Tokoh & lawan | 12-21 | si diremehkan vs bos | bos marah |
| Saingan unggul | 21-36 | saingan terlihat menang, tokoh terlihat kalah | diejek koran |
| Titik balik | 36-47 | perubahan alam membuktikan sesuatu | musim panas, celah menyempit |
| Klimaks | 48-64 | konsekuensi spektakuler | rel meliuk, kereta jatuh, ledakan |

## Aturan teknis HyperFrames
- Semua visual adalah fungsi murni dari waktu `t`. Dilarang `Math.random()` tanpa seed, `Date.now()`, `requestAnimationFrame`, atau delta antar frame.
- Audio dipasang sebagai elemen `<audio data-start data-duration data-track-index>`, bukan diputar lewat JavaScript.
- Untuk aturan komposisi terbaru, pasang skill resmi: `npx skills add heygen-com/hyperframes`. Jika berbeda dengan file ini, ikuti yang resmi.

## Referensi
- `references/visual.md`: kamera, latar, cahaya, warna, karakter, caption, audio. Baca sebelum membuat shot list.
- `references/breakdown.md`: bedah video referensi per detik. Baca untuk meniru ritme.

## Adaptasi Aza (2026-12-26)
Skill ini dipasang atas permintaan Aza untuk project 3d-animate. Yang berbeda dari skill aslinya adalah **desain karakter**: Aza memakai karakter 2D gaya anime (mis. anak hoodie teal + ransel oranye + kucing tabby oranye, sesuai gambar referensi hybrid), bukan stickman kepala bulat putih. Aturan lain tetap berlaku: background 3D Three.js, kamera tidak pernah diam dan angle berubah-ubah ala anime, caption 1-2 kata, render HyperFrames (CI GitHub untuk hasil artifact). Test pendek 10 detik boleh untuk pengujian pipeline sebelum episode 45-75 detik.
