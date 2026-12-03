#!/usr/bin/env bash
# OpenPrimer Architecture & Zero-Defect Compliance Audit (Linux/macOS Bash)
set -euo pipefail

STRICT=0
if [[ "${1:-}" == "--strict" ]]; then STRICT=1; fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_SRC="$REPO_ROOT/web/src"
MOBILE_DIR="$REPO_ROOT/mobile"
VIOLATIONS=0

echo "=== OpenPrimer Architecture & Zero-Defect Compliance Audit ==="

# R1: Zero @deprecated annotations
DEP_HITS="$(grep -rnE '@deprecated\b' "$WEB_SRC" "$MOBILE_DIR/App.js" "$MOBILE_DIR/locales.js" 2>/dev/null || true)"
if [[ -z "$DEP_HITS" ]]; then
  echo "[PASS] R1: Zero @deprecated annotations found."
else
  COUNT="$(echo "$DEP_HITS" | wc -l | tr -d ' ')"
  echo "[FAIL] R1: Found $COUNT @deprecated annotations:"
  echo "$DEP_HITS" | head -n 20
  VIOLATIONS=$((VIOLATIONS + COUNT))
fi

# R2: Zero silent empty catch {} blocks
EMPTY_CATCH="$(grep -rlnP 'catch\s*(\([^)]*\))?\s*\{\s*\}' "$WEB_SRC" 2>/dev/null || true)"
if [[ -z "$EMPTY_CATCH" ]]; then
  echo "[PASS] R2: Zero silent empty catch {} blocks in web/src."
else
  COUNT="$(echo "$EMPTY_CATCH" | wc -l | tr -d ' ')"
  echo "[WARN] R2: Found $COUNT files with empty catch {} blocks:"
  echo "$EMPTY_CATCH" | head -n 20
  VIOLATIONS=$((VIOLATIONS + COUNT))
fi

# R3: Zero 'use client' importing server-only or pg
LEAKS=0
while IFS= read -r -d '' file; do
  if head -n 3 "$file" | grep -qE "^['\"]use client['\"]"; then
    if grep -qE "from ['\"](server-only|pg)['\"]" "$file"; then
      echo "[FAIL] R3: Server leak in $file"
      LEAKS=$((LEAKS + 1))
    fi
  fi
done < <(find "$WEB_SRC" -type f \( -name '*.ts' -o -name '*.tsx' \) -print0)
if [[ "$LEAKS" -eq 0 ]]; then
  echo "[PASS] R3: Zero client-to-server-only import leaks."
else
  VIOLATIONS=$((VIOLATIONS + LEAKS))
fi

# R4: dependency-cruiser
echo "[INFO] R4: Running dependency-cruiser architecture boundary check..."
if (cd "$REPO_ROOT/web" && npm run audit:arch); then
  echo "[PASS] R4: dependency-cruiser passed cleanly."
else
  echo "[FAIL] R4: dependency-cruiser reported violations."
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo "=== Summary: $VIOLATIONS total issue(s) ==="
if [[ "$STRICT" -eq 1 && "$VIOLATIONS" -gt 0 ]]; then exit 1; fi
exit 0
