#!/usr/bin/env bash
# Takes the picture that link previews show (og:image) and saves it as assets/media/sharing.png.
#
#   hugo --minify && scripts/make-sharing-image.sh [site-dir]     site-dir default: public
#
# The picture is the hidden page /share-card/ of the built site (content/share-card.md,
# block "share-card"): name, role and university from data/authors/me.yaml, research
# directions and their diagrams from the home page. This script serves the built site on a
# local port, opens that page in headless Chrome at 1200 x 630 and saves what it sees.
#
# GitHub runs this after every site build (.github/workflows/build.yml) and saves the picture
# straight into the built site (SHARE_OUT=public/media/sharing.png), so the published picture
# always matches the site. The copy in assets/media/sharing.png is what the theme publishes
# when that step fails, and what its size tags are read from. To refresh that copy by hand,
# build with the real address so that the card shows it, then commit the file:
#   hugo --minify --baseURL https://<user>.github.io/ && scripts/make-sharing-image.sh public
#
# Environment: CHROME = browser binary (default: google-chrome, chromium, ...)
#              CHROME_FLAGS = extra flags, SHARE_OUT = where to save (default assets/media/sharing.png)
set -euo pipefail

SITE="${1:-public}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${SHARE_OUT:-$ROOT/assets/media/sharing.png}"
PAGE="share-card/"
WIDTH=1200
HEIGHT=630

if [ ! -f "$SITE/$PAGE/index.html" ]; then
  echo "make-sharing-image: $SITE/${PAGE}index.html not found. Build the site first (hugo --minify)." >&2
  exit 1
fi

CHROME_BIN="${CHROME:-}"
if [ -z "$CHROME_BIN" ]; then
  for c in google-chrome google-chrome-stable chromium chromium-browser chrome; do
    if command -v "$c" >/dev/null 2>&1; then CHROME_BIN="$c"; break; fi
  done
fi
if [ -z "$CHROME_BIN" ]; then
  echo "make-sharing-image: no Chrome or Chromium found. Set CHROME=/path/to/chrome." >&2
  exit 1
fi

WORK="$(mktemp -d)"
SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ]; then kill "$SERVER_PID" 2>/dev/null || true; fi
  rm -rf "$WORK"
}
trap cleanup EXIT

PORT="$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1]); s.close()')"
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$SITE" >"$WORK/server.log" 2>&1 &
SERVER_PID=$!
URL="http://127.0.0.1:$PORT/$PAGE"
for _ in $(seq 1 50); do
  if python3 -c "import urllib.request,sys; urllib.request.urlopen(sys.argv[1], timeout=2)" "$URL" 2>/dev/null; then break; fi
  sleep 0.2
done

# --virtual-time-budget lets the page finish loading its fonts before the picture is taken.
# shellcheck disable=SC2086
"$CHROME_BIN" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --no-first-run --no-default-browser-check --disable-background-networking \
  --disable-component-update --disable-sync --user-data-dir="$WORK/profile" \
  --force-device-scale-factor=1 --window-size="$WIDTH,$HEIGHT" \
  --virtual-time-budget=15000 --run-all-compositor-stages-before-draw \
  ${CHROME_FLAGS:-} --screenshot="$WORK/sharing.png" "$URL" >"$WORK/chrome.log" 2>&1 || {
    echo "make-sharing-image: Chrome failed:" >&2; tail -n 20 "$WORK/chrome.log" >&2; exit 1; }

# Only replace the old picture with a PNG of exactly the right size
python3 - "$WORK/sharing.png" "$WIDTH" "$HEIGHT" <<'PY'
import struct, sys
path, width, height = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
try:
    head = open(path, "rb").read(24)
except OSError:
    sys.exit("make-sharing-image: Chrome did not produce a picture.")
if head[:8] != b"\x89PNG\r\n\x1a\n":
    sys.exit("make-sharing-image: the result is not a PNG file.")
size = struct.unpack(">II", head[16:24])
if size != (width, height):
    sys.exit(f"make-sharing-image: the picture is {size[0]} x {size[1]}, expected {width} x {height}.")
PY

mkdir -p "$(dirname "$OUT")"
cp "$WORK/sharing.png" "$OUT"
echo "make-sharing-image: wrote $OUT ($(wc -c <"$OUT" | tr -d ' ') bytes, ${WIDTH} x ${HEIGHT})"
