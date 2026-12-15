#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo 'Calculadora de Dosis - vista previa Vercel (no altera la URL publica)'
command -v node >/dev/null || { echo 'Instala Node.js: https://nodejs.org'; exit 1; }
npm ci
npm test
npm run build
if ! npx --yes vercel@latest whoami >/dev/null 2>&1; then
  npx --yes vercel@latest login
fi
npx --yes vercel@latest link --yes --project calculadora-dosis --scope nosoyelmaxis-projects
npx --yes vercel@latest deploy --yes --scope nosoyelmaxis-projects
printf '\nLa URL de arriba es una vista previa. Produccion no se modifico.\n'
