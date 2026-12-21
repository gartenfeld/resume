#!/bin/bash
# Copy src/resume.tex to a work dir, apply an optional Python edit script, build with XeLaTeX,
# and fail if the PDF is not exactly one page. The repo copy is never modified.
# Usage: ./tailor-resume.sh <out-dir> [edits.py]   (edits.py gets the .tex path as argv[1])
set -euo pipefail
OUT="${1:?out dir}"; EDITS="${2:-}"
REPO="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$OUT" && cp "$REPO/src/resume.tex" "$OUT/resume.tex"
ln -sfn "$REPO/src/fonts" "$OUT/fonts"
[ -n "$EDITS" ] && python3 -I "$EDITS" "$OUT/resume.tex"
(cd "$OUT" && latexmk -xelatex -interaction=nonstopmode -outdir=build resume.tex >/dev/null 2>&1) || { echo "LaTeX build failed; see $OUT/build/resume.log"; exit 1; }
PAGES=$(pdfinfo "$OUT/build/resume.pdf" | awk '/^Pages:/{print $2}')
[ "$PAGES" = "1" ] || { echo "Resume is $PAGES pages; must be 1. Shorten the edits."; exit 1; }
cp "$OUT/build/resume.pdf" "$OUT/David_Rosson_Resume.pdf"
diff "$REPO/src/resume.tex" "$OUT/resume.tex" || true
echo "OK: $OUT/David_Rosson_Resume.pdf (1 page)"
