import { existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

// Tempo-fit the raw Indonesian narration clips to their timeline targets so the
// voice-over always lands inside its scene. Runs in CI before the Remotion render.
const rawDir = resolve("public/audio/quantum-voice/raw");
const outDir = resolve("public/audio/quantum-voice");

const jobs = [
  { file: "quantum-01.mp3", target: 9.7 },
  { file: "quantum-02.mp3", target: 15.6 },
  { file: "quantum-03.mp3", target: 13.6 },
  { file: "quantum-04.mp3", target: 16.4 },
  { file: "quantum-05.mp3", target: 14.4 },
  { file: "quantum-06.mp3", target: 10.2 },
];

const runFfmpeg = (args) => {
  const result = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || `ffmpeg exited with ${result.status}`);
};

const durationOf = (file) => {
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], {
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(result.stderr || "ffprobe failed");
  const value = parseFloat(result.stdout.trim());
  if (!Number.isFinite(value) || value <= 0) throw new Error(`Could not read duration of ${file}`);
  return value;
};

mkdirSync(outDir, { recursive: true });

for (const { file, target } of jobs) {
  const input = join(rawDir, file);
  if (!existsSync(input)) throw new Error(`Missing raw narration clip: ${input}`);
  const natural = durationOf(input);
  const tempo = natural / target;

  // Chain atempo segments; ffmpeg accepts 0.5-2.0 per segment on all versions.
  let remaining = tempo;
  const filters = [];
  while (remaining > 2) {
    filters.push("atempo=2");
    remaining /= 2;
  }
  while (remaining < 0.5) {
    filters.push("atempo=0.5");
    remaining /= 0.5;
  }
  filters.push(`atempo=${remaining.toFixed(4)}`);

  const output = join(outDir, file);
  runFfmpeg([
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    input,
    "-filter:a",
    filters.join(","),
    "-c:a",
    "libmp3lame",
    "-q:a",
    "2",
    output,
  ]);

  const fitted = durationOf(output);
  console.log(
    `${file}: natural ${natural.toFixed(2)}s -> target ${target}s (chain ${filters.join(",")}) => ${fitted.toFixed(2)}s`,
  );
  if (Math.abs(fitted - target) > 0.45) {
    throw new Error(`${file} fitted to ${fitted.toFixed(2)}s, expected ${target}s (±0.45s)`);
  }
}

console.log("All narration clips fit the timeline.");
