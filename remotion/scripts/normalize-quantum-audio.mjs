import { renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const input = resolve("out/quantum-computer-fast.mp4");
const output = resolve("out/quantum-computer-fast-normalized.mp4");
const run = (args) => {
  const result = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || `ffmpeg exited with ${result.status}`);
  return result.stderr;
};

const measured = run([
  "-hide_banner",
  "-nostats",
  "-i",
  input,
  "-af",
  "loudnorm=I=-16:TP=-4.5:LRA=11:print_format=json",
  "-f",
  "null",
  "-",
]);
const match = measured.match(/\{\s*"input_i"[\s\S]*?\}/);
if (!match) throw new Error("Could not read FFmpeg loudness analysis.");
const stats = JSON.parse(match[0]);
const args = [
  "-y",
  "-hide_banner",
  "-i",
  input,
  "-map",
  "0:v:0",
  "-map",
  "0:a:0",
  "-c:v",
  "copy",
  "-af",
  `loudnorm=I=-16:TP=-4.5:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary`,
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "48000",
  "-movflags",
  "+faststart",
  output,
];
const finalLog = run(args);
console.log(finalLog.trim());
renameSync(output, input);
console.log(`Loudness-normalized ${input} to -16 LUFS / -4.5 dBTP target.`);
