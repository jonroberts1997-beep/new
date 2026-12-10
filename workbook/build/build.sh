#!/usr/bin/env bash
# Build the workbook PDF: render HTML, add fillable fields, make page previews.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
node build/render.js out/raw.pdf out/fields.json
python3 build/add_fields.py out/raw.pdf out/fields.json "Radical-Gardening-Workbook.pdf"
rm -f out/raw.pdf
if [ "${PREVIEW:-1}" = "1" ]; then
  rm -f out/page-*.png
  pdftoppm -r 80 -png "Radical-Gardening-Workbook.pdf" out/page
fi
ls -la "Radical-Gardening-Workbook.pdf"
