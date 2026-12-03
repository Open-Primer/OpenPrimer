#!/usr/bin/env bash
# OpenPrimer Universal 9-Language i18n & Zero-Hardcoding Audit (Linux/macOS Bash)
set -euo pipefail

STRICT=0
if [[ "${1:-}" == "--strict" ]]; then STRICT=1; fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPONENTS_DIR="$REPO_ROOT/web/src/components"
VIOLATIONS=0

echo "=== OpenPrimer 9-Language i18n & Zero-Hardcoding Audit ==="

# I1: Hardcoded language branches in components
HITS="$(grep -rnE "\b(language|lang)\s*===?\s*['\"](FR|EN|ES|DE|ZH|PT|AR|HI|UR|fr|en|es|de|zh|pt|ar|hi|ur)['\"]|\bconst\s+is(FR|EN|ES|DE|ZH)\b" "$COMPONENTS_DIR" 2>/dev/null || true)"
if [[ -z "$HITS" ]]; then
  echo "[PASS] I1: Zero hardcoded language checks in web/src/components/."
else
  COUNT="$(echo "$HITS" | wc -l | tr -d ' ')"
  echo "[FAIL] I1: Found $COUNT hardcoded language checks in web/src/components/:"
  echo "$HITS" | head -n 25
  VIOLATIONS=$((VIOLATIONS + COUNT))
fi

# I2: Web 9-language parity
echo "[INFO] I2: Checking 9-language parity in web/src/lib/translations.ts..."
if ! (cd "$REPO_ROOT/web" && npx tsx -e "
import { STATIC_UI_STRINGS } from './src/lib/translations';
const langs = ['EN','FR','ES','DE','ZH','PT','AR','HI','UR'];
const base = new Set(Object.keys((STATIC_UI_STRINGS as any).EN || {}));
let err = 0;
console.log('Base EN key count:', base.size);
for (const l of langs) {
  const d = (STATIC_UI_STRINGS as any)[l];
  if (!d) { console.error('[FAIL] Missing', l); err++; continue; }
  const k = new Set(Object.keys(d));
  const m = [...base].filter(x => !k.has(x));
  const e = [...k].filter(x => !base.has(x));
  if (m.length || e.length) { console.error('[FAIL]', l, 'missing:', m.length, 'extra:', e.length); err += m.length + e.length; }
  else console.log('[PASS]', l + ':', k.size + '/' + base.size);
}
process.exit(err > 0 ? 1 : 0);
"); then
  VIOLATIONS=$((VIOLATIONS + 1))
fi

# I3: Mobile 9-language parity
echo "[INFO] I3: Checking 9-language parity in mobile/locales.js..."
if ! (cd "$REPO_ROOT/web" && npx tsx -e "
import { LOCALIZED_STRINGS } from '../mobile/locales.js';
const langs = ['EN','FR','ES','DE','ZH','PT','AR','HI','UR'];
const base = new Set(Object.keys(LOCALIZED_STRINGS.EN || {}));
let err = 0;
for (const l of langs) {
  const d = LOCALIZED_STRINGS[l];
  if (!d) { console.error('[FAIL] Mobile missing', l); err++; continue; }
  const k = new Set(Object.keys(d));
  const m = [...base].filter(x => !k.has(x));
  if (m.length) { console.error('[FAIL] Mobile', l, 'missing:', m.join(', ')); err += m.length; }
  else console.log('[PASS] Mobile', l + ':', k.size + '/' + base.size);
}
process.exit(err > 0 ? 1 : 0);
"); then
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo "=== Summary: $VIOLATIONS total i18n issue(s) ==="
if [[ "$STRICT" -eq 1 && "$VIOLATIONS" -gt 0 ]]; then exit 1; fi
exit 0
