import { existsSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const input = resolve("out/cat-running.mp4");
const output = resolve("out/cat-running-normalized.mp4");
const TARGET_I = -16;
const TARGET_TP = -4;

if (!existsSync(input)) {
  throw new Error(`Rendered video not found: ${input}. Run npm run render:catrun first.`);
}

const run = (args) => {
  const result = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || `ffmpeg exited with ${result.status}`);
  return result.stderr;
};

const measure = (file) => {
  const log = run([
    "-hide_banner", "-nostats", "-i", file,
    "-af", `loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=11:print_format=json`,
    "-f", "null", "-",
  ]);
  const match = log.match(/\{\s*"input_i"[\s\S]*?\}/);
  if (!match) throw new Error("Could not read FFmpeg loudness analysis.");
  return JSON.parse(match[0]);
};

// Mix CatRun adalah mix baru (tick langkah ritmis + foley + vokalisasi lokal),
// jadi levelnya diukur dulu lalu dinormalisasi dua tahap dengan loudnorm
// menuju target skill sound-effects: sekitar -16 LUFS, true peak -4 dBFS.
const stats = measure(input);
run([
  "-y", "-hide_banner", "-i", input,
  "-map", "0:v:0", "-map", "0:a:0",
  "-c:v", "copy",
  // loudnorm menambah padding di ujung audio (run pertama jadi 10,1 detik),
  // jadi audio dipotong tepat 10 detik agar durasi akhir sesuai komposisi.
  "-af", `loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary,atrim=end=10,asetpts=N/SR/TB`,
  "-t", "10",
  "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-movflags", "+faststart", output,
]);
renameSync(output, input);

// loudnorm linear bisa meleset dari target pada mix yang sangat dinamis
// (run kedua terukur -18,3 LUFS), jadi hasil akhir diukur lagi dan gain-nya
// dikoreksi menuju -16 LUFS dengan limiter true peak -4 dBFS.
for (let attempt = 0; attempt < 2; attempt++) {
  const measured = measure(input);
  const gain = TARGET_I - Number(measured.input_i);
  console.log(`Measured ${measured.input_i} LUFS / ${measured.input_tp} dBTP; correction gain ${gain.toFixed(2)} dB.`);
  if (Math.abs(gain) <= 0.3) break;
  run([
    "-y", "-hide_banner", "-i", input,
    "-map", "0:v:0", "-map", "0:a:0",
    "-c:v", "copy",
    "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.63:level=false,atrim=end=10,asetpts=N/SR/TB`,
    "-t", "10",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-movflags", "+faststart", output,
  ]);
  renameSync(output, input);
}

const finalStats = measure(input);
console.log(`Final loudness ${finalStats.input_i} LUFS / ${finalStats.input_tp} dBTP in ${input}`);
