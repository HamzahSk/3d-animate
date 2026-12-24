import { existsSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const input = resolve("out/cat-running.mp4");
const output = resolve("out/cat-running-normalized.mp4");

if (!existsSync(input)) {
  throw new Error(`Rendered video not found: ${input}. Run npm run render:catrun first.`);
}

const run = (args) => {
  const result = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || `ffmpeg exited with ${result.status}`);
  return result.stderr;
};

// Mix CatRun adalah mix baru (tick langkah ritmis + foley + vokalisasi lokal),
// jadi levelnya diukur dulu lalu dinormalisasi dua tahap dengan loudnorm
// menuju target skill sound-effects: sekitar -16 LUFS, true peak -4 dBFS.
const measured = run([
  "-hide_banner", "-nostats", "-i", input,
  "-af", "loudnorm=I=-16:TP=-4:LRA=11:print_format=json",
  "-f", "null", "-",
]);
const match = measured.match(/\{\s*"input_i"[\s\S]*?\}/);
if (!match) throw new Error("Could not read FFmpeg loudness analysis.");
const stats = JSON.parse(match[0]);
const args = [
  "-y", "-hide_banner", "-i", input,
  "-map", "0:v:0", "-map", "0:a:0",
  "-c:v", "copy",
  // loudnorm menambah padding di ujung audio (run pertama jadi 10,1 detik),
  // jadi audio dipotong tepat 10 detik agar durasi akhir sesuai komposisi.
  "-af", `loudnorm=I=-16:TP=-4:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary,atrim=end=10,asetpts=N/SR/TB`,
  "-t", "10",
  "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-movflags", "+faststart", output,
];
const finalLog = run(args);
console.log(finalLog.trim());
renameSync(output, input);
console.log(`Loudness-normalized ${input} to -16 LUFS / -4 dBTP target.`);
