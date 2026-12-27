# Teknik detail — jebakan (§10)

Tabel gejala → sebab → obat untuk `techniques.md` §10. Buka saat hasil render/scrub menyimpang dari yang direncanakan, sebelum mengubah resepnya.

| Gejala | Sebab | Obat |
|---|---|---|
| Seluruh frame putih menyala | bloom threshold rendah + additive layers | threshold ≥.5; latar NormalBlending |
| Elemen muncul mendahului animasinya | selector CSS lebih spesifik dari state-awal `opacity:0` | jangan tulis opacity di selector spesifik; GSAP yang beri nilai akhir |
| Edit JS "tidak ngefek" | browser cache module (heuristic) | server `Cache-Control: no-store` |
| Ornamen 3D jadi garis putih | benda pipih diputar penuh sumbu Y | goyangan sinus, bukan rotasi penuh |
| Ekor blur terpotong kotak | filter region default 110% | x/y -70%, width/height 240% |
| Teks "gelap/kusam" | tumpukan glow menghisap kontras | hapus glow judul, putih penuh |
| Pita terang memotong teks di horizon | garis grid menumpuk di titik temu | fade grid sebelum horizon |
| Scrub menghasilkan gambar beda-beda | ada random/akumulasi di render | lihat daftar larangan determinisme |
| Teks patah/selebar salah saat split | split sebelum font termuat | tunggu `document.fonts.ready` |
| Huruf/pill "flash" sesaat sebelum animasi masuknya | `tl.set(el,{autoAlpha:1})` lalu `fromTo(...immediateRender:false)` mulai beberapa frame kemudian | state awal `.ch`, `.hl-t`, tanda baca = `opacity:0` DI CSS, bukan hanya pembungkusnya |
| Kartu kontrol/teks bergetar lebarnya saat angka berjalan | digit proporsional (1 lebih sempit dari 8) | `font-variant-numeric:tabular-nums` + `min-width` pada elemen angka |
| Screenshot scrub tertinggal satu langkah / tidak sinkron | GSAP menulis gaya lazy di tick berikutnya dan kanvas menunggu rAF (dithrottle di tab tersembunyi) | sediakan `OPENER.seek(t)` = `tl.pause(); tl.time(t); gsap.ticker.tick(); render(t)` dan pakai itu dari puppeteer/konsol |
