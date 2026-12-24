#!/usr/bin/env bash
# Statik saytı Cloudflare Pages-ə yerləşdirmək üçün təmiz `dist/` qovluğu yaradır.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

rm -rf dist
mkdir -p dist

cp index.html 404.html favicon.ico site.webmanifest robots.txt sitemap.xml _headers dist/
cp -R assets dist/assets

echo "✓ Sayt dist/ qovluğuna yığıldı."
