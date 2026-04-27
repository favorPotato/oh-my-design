#!/usr/bin/env bash
# One-shot setup for the ui-design skill.
# Installs Node deps and the chromium browser used by Playwright. esbuild
# (also installed by `npm install`) is invoked at runtime by lib/build.ts —
# no separate build step here.

set -euo pipefail

cd "$(dirname "$0")"

echo "==> npm install"
npm install --silent

echo "==> playwright install chromium"
npx --yes playwright install chromium

echo "==> done. skill ready at: $(pwd)"
