#!/usr/bin/env bash
# Prints the CV page of the built site to the PDF behind its "Download PDF" button.
#
#   scripts/make-cv-pdf.sh [site-dir]        site-dir = Hugo's output folder (default: public)
#
# It serves the built site on a local port, opens /cv/ in headless Chrome and saves
# the printed page over <site-dir>/<path of the PDF>. The path of the PDF is read from
# the page itself (data-cv-pdf on the button), so it only has to be set in content/cv.md.
# The print layout is in assets/css/hbx/blocks/cv/style.css (@media print).
#
# GitHub runs this after every site build (.github/workflows/build.yml). To refresh the
# copy that is kept in the repository as a fallback:
#   hugo --minify && scripts/make-cv-pdf.sh public && cp public/uploads/*-CV.pdf static/uploads/
#
# Environment: CHROME = browser binary (default: google-chrome, chromium, ...)
#              CHROME_FLAGS = extra flags, CV_PAGE = page to print (default: cv/)
set -euo pipefail

SITE="${1:-public}"
PAGE="${CV_PAGE:-cv/}"
HTML="$SITE/${PAGE%/}/index.html"

if [ ! -f "$HTML" ]; then
  echo "make-cv-pdf: $HTML not found. Build the site first (hugo --minify)." >&2
  exit 1
fi

# Path of the PDF, as written on the download button (quoted or not, the HTML may be minified)
REL="$(grep -o 'data-cv-pdf=[^ >]*' "$HTML" | head -n 1 | sed -E "s/^data-cv-pdf=//; s/^[\"']//; s/[\"']\$//" || true)"
if [ -z "$REL" ]; then
  echo "make-cv-pdf: the CV page has no download button (pdf: is empty in content/cv.md), nothing to do."
  exit 0
fi
case "$REL" in
  /*|*..*) echo "make-cv-pdf: refusing to write outside the site: $REL" >&2; exit 1 ;;
esac

CHROME_BIN="${CHROME:-}"
if [ -z "$CHROME_BIN" ]; then
  for c in google-chrome google-chrome-stable chromium chromium-browser chrome; do
    if command -v "$c" >/dev/null 2>&1; then CHROME_BIN="$c"; break; fi
  done
fi
if [ -z "$CHROME_BIN" ]; then
  echo "make-cv-pdf: no Chrome or Chromium found. Set CHROME=/path/to/chrome." >&2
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

# --virtual-time-budget lets the page finish loading its fonts before it is printed.
# shellcheck disable=SC2086
"$CHROME_BIN" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --no-first-run --no-default-browser-check --disable-background-networking \
  --disable-component-update --disable-sync --user-data-dir="$WORK/profile" \
  --no-pdf-header-footer --virtual-time-budget=15000 --run-all-compositor-stages-before-draw \
  ${CHROME_FLAGS:-} --print-to-pdf="$WORK/cv.pdf" "$URL" >"$WORK/chrome.log" 2>&1 || {
    echo "make-cv-pdf: Chrome failed:" >&2; tail -n 20 "$WORK/chrome.log" >&2; exit 1; }

# Only replace the old file with something that really is a PDF
if [ ! -s "$WORK/cv.pdf" ] || [ "$(head -c 5 "$WORK/cv.pdf")" != "%PDF-" ]; then
  echo "make-cv-pdf: Chrome did not produce a PDF:" >&2; tail -n 20 "$WORK/chrome.log" >&2; exit 1
fi
SIZE="$(wc -c <"$WORK/cv.pdf" | tr -d ' ')"
if [ "$SIZE" -lt 8000 ]; then
  echo "make-cv-pdf: the PDF is only $SIZE bytes, that cannot be a full CV. Keeping the old file." >&2
  exit 1
fi

mkdir -p "$(dirname "$SITE/$REL")"
cp "$WORK/cv.pdf" "$SITE/$REL"
echo "make-cv-pdf: wrote $SITE/$REL ($SIZE bytes) from $PAGE"
