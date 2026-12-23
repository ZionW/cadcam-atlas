#!/bin/bash
# 重新輸出 PDF（需要 Google Chrome）
cd "$(dirname "$0")"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --user-data-dir="$(mktemp -d)" --no-first-run --no-pdf-header-footer --print-to-pdf="$PWD/cadcam-atlas.pdf" --virtual-time-budget=10000 "file://$PWD/index.html" 2>/dev/null
