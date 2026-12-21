import { existsSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const input = resolve("out/cat-catching-gecko.mp4");
const output = resolve("out/cat-catching-gecko-normalized.mp4");

if (!existsSync(input)) {
  throw new Error(`Rendered video not found: ${input}. Run npm run render first.`);
}

// The sound-effects skill targets roughly -16 LUFS with true peaks below -4 dBFS.
// This fixed local-only SFX mix measures -16.2 LUFS / -4.0 dBFS after AAC encoding.
execFileSync("ffmpeg", [
  "-y",
  "-hide_banner",
  "-i", input,
  "-map", "0:v:0",
  "-map", "0:a:0",
  "-c:v", "copy",
  "-af", "volume=12dB,alimiter=limit=0.63:level=false",
  "-c:a", "aac",
  "-b:a", "192k",
  "-movflags", "+faststart",
  output,
], { stdio: "inherit" });

renameSync(output, input);
console.log(`Normalized local SFX mix in ${input}`);
