#!/usr/bin/env bash
set -euo pipefail
mkdir -p assets/icons assets/fonts
cd assets

echo "[fetch] Lucide icons"
if [ ! -d icons/lucide ]; then
  git clone --depth 1 https://github.com/lucide-icons/lucide.git icons/lucide
fi

echo "[fetch] Phosphor icons"
if [ ! -d icons/phosphor ]; then
  git clone --depth 1 https://github.com/phosphor-icons/core.git icons/phosphor
fi

echo "[fetch] Simple Icons"
if [ ! -d icons/simple-icons ]; then
  git clone --depth 1 https://github.com/simple-icons/simple-icons.git icons/simple-icons
fi

echo "[fetch] Cairo font (Google Fonts, OFL)"
if [ ! -d fonts/cairo ]; then
  git clone --depth 1 https://github.com/google/fonts.git /tmp/gf 2>/dev/null || true
  if [ -d /tmp/gf/ofl/cairo ]; then
    mkdir -p fonts/cairo && cp /tmp/gf/ofl/cairo/* fonts/cairo/ || true
    rm -rf /tmp/gf
  fi
fi

echo "[done] sources fetched"
