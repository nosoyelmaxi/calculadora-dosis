#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
command -v node >/dev/null || { echo 'Instala Node.js LTS primero.'; exit 1; }
if [ ! -d node_modules ]; then npm install; fi
npm run dev
