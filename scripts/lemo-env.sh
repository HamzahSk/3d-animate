#!/bin/sh
# Environment for the Lemo-Opuscar film pipeline in this sandbox.
#   sh scripts/lemo-env.sh          # prints the exports
#   eval "$(sh scripts/lemo-env.sh)" # applies them to the current shell
HERE=$(cd "$(dirname "$0")/.." && pwd)
LIB=${LEMO_OPUSCAR_HOME:-$HERE/lemo-opuscar}

# ffmpeg 9 (static, from the imageio-ffmpeg wheel) — the pipeline needs ffmpeg 7+
PATH="$HERE/vendor/ffmpeg/bin:$PATH"
export PATH

# the headless browser: @sparticuz/chromium, extracted to /tmp on first use.
# If it is absent, leave PLAYWRIGHT_CHROME unset and let playwright find its own
# installed browser (core/render/page.mjs falls back to playwright's registry).
if [ -z "$PLAYWRIGHT_CHROME" ]; then
  PLAYWRIGHT_CHROME=$(cd "$LIB" && node --input-type=module -e \
    "import c from '@sparticuz/chromium'; process.stdout.write(await c.executablePath())" 2>/dev/null) || PLAYWRIGHT_CHROME=
fi
export PLAYWRIGHT_CHROME
# NSS libs the browser needs (Amazon Linux 2023 build), vendored
if [ -d "$HERE/vendor/al2023/lib" ]; then
  LD_LIBRARY_PATH="$HERE/vendor/al2023/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
  export LD_LIBRARY_PATH
fi

export LEMO_OPUSCAR_HOME="$LIB"
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}

FFV=$(ffmpeg -version 2>/dev/null | head -n 1)
cat >&2 <<EOF
lemo-env: LIB=$LIB
lemo-env: PLAYWRIGHT_CHROME=$PLAYWRIGHT_CHROME
lemo-env: LD_LIBRARY_PATH=$LD_LIBRARY_PATH
lemo-env: $FFV
EOF
echo "export LEMO_OPUSCAR_HOME='$LIB' PATH='$PATH' PLAYWRIGHT_CHROME='$PLAYWRIGHT_CHROME' LD_LIBRARY_PATH='$LD_LIBRARY_PATH' LEMO_ANGLE='${LEMO_ANGLE:-swiftshader}'"
