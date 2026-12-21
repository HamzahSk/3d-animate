#!/usr/bin/env bash
set -euo pipefail

# Script lives at .opencode/skills/blender-rust/scripts/setup_rust_helper.sh
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../../../.." && pwd)"
mkdir -p "$ROOT_DIR/rust"

if [ ! -f "$ROOT_DIR/rust/animgen/Cargo.toml" ]; then
  mkdir -p "$ROOT_DIR/rust/animgen/src"
  cat > "$ROOT_DIR/rust/animgen/Cargo.toml" <<'TOML'
[package]
name = "animgen"
version = "0.1.0"
edition = "2021"

[dependencies]
TOML
  cat > "$ROOT_DIR/rust/animgen/src/main.rs" <<'RS'
use std::env;

fn main() {
    let mut fps = 30u32;
    let mut duration = 3u32;
    let mut name = String::from("animation");

    let mut args = env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--fps" => fps = args.next().unwrap_or_else(|| "30".into()).parse().unwrap_or(30),
            "--duration" => duration = args.next().unwrap_or_else(|| "3".into()).parse().unwrap_or(3),
            "--name" => name = args.next().unwrap_or_else(|| "animation".into()),
            _ => {}
        }
    }

    let frames = fps * duration;
    println!("name={}", name);
    println!("fps={}", fps);
    println!("duration_seconds={}", duration);
    println!("total_frames={}", frames);
    println!("suggested_output=out/{}.mp4", name);
}
RS
  echo "Created rust/animgen"
else
  echo "rust/animgen already exists"
fi
