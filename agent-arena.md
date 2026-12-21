# agent-arena.md — instruksi untuk agent Arena di repo ini

File ini khusus untuk agent (bukan untuk manusia). Bacalah di awal sesi, dan ikuti dua aturan di
bawah kalau pengguna meminta video, animasi, atau pekerjaan yang butuh terminal.

## Dua aturan utama

1. **Tidak ada biner yang di-commit.** Video, gambar render besar, dan build artifact **tidak**
   pernah masuk Git. Repo hanya menyimpan *sumber*: kode, timeline, subtitle, dan skrip build.
   Hasil akhir diserahkan sebagai **artifact** GitHub Actions.
2. **Butuh terminal? Pakai GitHub Actions.** Kalau tugas butuh toolchain (render video, build,
   test, menjalankan skrip Python/Node, menginstall dependensi, konversi format), jangan
   mengerjakannya di terminal sandbox — tulis/trigger sebuah **workflow** dan biarkan CI yang
   menjalankannya, lalu ambil artifact-nya. Terminal sandbox dipakai hanya untuk hal ringan:
   membaca/menulis file, `git`, dan `gh`.

## Alur standar: "buat video"

1. **Tulis sumbernya.** Letakkan di `films/<nama>/` (atau `remotion/`). Ikuti pola yang ada:
   `index.html` + `main.js` + `timeline.js` + `mix.py` + `build.sh` untuk film Lemo-Opuscar;
   `src/` untuk Remotion. Jangan salin biner ke dalam folder.
2. **Commit & push** ke branch sesi (`git push origin <branch>`).
3. **Jalankan workflow render:**
   ```bash
   gh workflow run "Lemo Opuscar Render" --ref "$BRANCH" -f film=films/<nama> -f fps=30 -f size=1920x1080
   ```
4. **Tunggu dan ambil hasilnya:**
   ```bash
   gh run watch <run-id>          # atau: gh run list --workflow="Lemo Opuscar Render" --limit 3
   gh run download <run-id> -n lemo-opuscar-film -D out/
   ```
5. **Serahkan ke pengguna** (file lokal via `present_file`, atau tautan artifact run).

Kalau workflow render belum cocok (gaya/toolchain lain), **buat workflow baru** di
`.github/workflows/` dengan `workflow_dispatch`, lalu trigger seperti di atas. Jangan render di
sandbox hanya karena workflow terasa lama — pengguna memilih workflow.

## Kalau butuh "sekali jalan" lain

Tambahkan workflow `workflow_dispatch` dengan input yang jelas dan satu langkah
`actions/upload-artifact@v4`. Pola dasarnya:

```yaml
name: <Nama>
on:
  workflow_dispatch:
    inputs:
      something: { description: "...", required: true, type: string }
permissions:
  contents: read
jobs:
  do-it:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Do the work
        run: <perintah>
      - uses: actions/upload-artifact@v4
        with:
          name: <nama-artifact>
          path: <hasil>
          if-no-files-found: error
          retention-days: 14
```

## Workflow yang sudah ada

| Workflow | File | Pemicu | Artifact |
|---|---|---|---|
| Lemo Opuscar Render | `.github/workflows/lemo-opuscar-render.yml` | push `films/**`, manual (`film`, `fps`, `size`, `workers`) | `lemo-opuscar-film`, `lemo-opuscar-frames` |
| OpenCode Animation CI | `.github/workflows/opencode-animation.yml` | manual (`prompt`, `model`, `commit_result`) | `opencode-animation-output` |
| Remotion Video Render | `.github/workflows/remotion-render.yml` | push `remotion/**`, manual | `cat-catching-gecko-video`, `...-inspection-frames` |
| Black Hole Science Short | `.github/workflows/black-hole-render.yml` | push `remotion/**`, manual | video + frame inspeksi |

## Aturan repo lain

- Menjawab pengguna dalam **Bahasa Indonesia**; kode dan pesan commit boleh Inggris.
- Jangan menghapus atau mengubah workflow orang lain tanpa diminta; tambahkan saja.
- Secret yang tersedia: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`,
  `OPENROUTER_API_KEY`, `OPENCODE_API_KEY`. Jangan meminta token pada pengguna.
- Pipeline Lemo-Opuscar butuh ffmpeg 7+, headless Chromium, dan Python 3.11+. Di sandbox semua
  itu ada di `vendor/` (`eval "$(sh scripts/lemo-env.sh)"`), dan `scripts/setup-lemo-opuscar.sh`
  memasangnya ulang. Di CI, workflow yang memanggil script itu.
