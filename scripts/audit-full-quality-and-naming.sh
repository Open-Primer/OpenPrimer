#!/usr/bin/env bash
# OpenPrimer Full Code Quality, Repo Hygiene & Static Analysis Audit (Linux/macOS Bash)
set -euo pipefail

STRICT=0
if [[ "${1:-}" == "--strict" ]]; then STRICT=1; fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_DIR="$REPO_ROOT/web"
VIOLATIONS=0

echo "=== OpenPrimer Full Code Quality & Hygiene Audit ==="

# Q1: Repo & web root pollution check
POLLUTION="$(find "$REPO_ROOT" -maxdepth 1 -type f \( -name '*.js' -o -name '*.ts' \) ; find "$WEB_DIR" -maxdepth 1 -type f \( -name 'failed_mdx_*.md' -o -name 'generation_*.txt' -o -name '*.tar.gz' \))"
if [[ -z "$POLLUTION" ]]; then
  echo "[PASS] Q1: Zero root/web pollution files found."
else
  echo "[FAIL] Q1: Pollution files found:"
  echo "$POLLUTION"
  VIOLATIONS=$((VIOLATIONS + 1))
fi

# Q2: .ps1 / .sh parity for audit scripts
MISSING_SH=0
for ps in "$REPO_ROOT/scripts"/audit-*.ps1; do
  sh="${ps%.ps1}.sh"
  if [[ ! -f "$sh" ]]; then
    echo "[FAIL] Q2: Missing $sh"
    MISSING_SH=$((MISSING_SH + 1))
  fi
done
if [[ "$MISSING_SH" -eq 0 ]]; then
  echo "[PASS] Q2: 100% .ps1/.sh parity across audit scripts."
else
  VIOLATIONS=$((VIOLATIONS + MISSING_SH))
fi

cd "$WEB_DIR"

echo "[INFO] Q3: Running TypeScript strict typecheck (tsc --noEmit)..."
if npm run typecheck; then
  echo "[PASS] Q3: TypeScript typecheck passed."
else
  echo "[FAIL] Q3: TypeScript typecheck failed."
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo "[INFO] Q4: Running knip dead code & unused export scan..."
if npm run audit:dead-code; then
  echo "[PASS] Q4: knip reported zero dead code."
else
  echo "[WARN] Q4: knip detected unused files/exports/dependencies."
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo "[INFO] Q5: Running jscpd duplicate code scan..."
if npm run audit:duplication; then
  echo "[PASS] Q5: jscpd within duplication threshold."
else
  echo "[WARN] Q5: jscpd exceeded duplication threshold."
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo "=== Summary: $VIOLATIONS total check failure(s) ==="
if [[ "$STRICT" -eq 1 && "$VIOLATIONS" -gt 0 ]]; then exit 1; fi
exit 0
