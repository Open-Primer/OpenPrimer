<#
.SYNOPSIS
    OpenPrimer Universal 9-Language i18n & Zero-Hardcoding Audit (Windows PowerShell).
.DESCRIPTION
    Enforces AGENTS.md Section 1.D localization invariants:
      I1 - Zero hardcoded language-code checks (language === 'FR', isFR, etc.) in web/src/components/
      I2 - 100% key parity across all 9 canonical languages (EN, FR, ES, DE, ZH, PT, AR, HI, UR) in web STATIC_UI_STRINGS
      I3 - 100% key parity across all 9 canonical languages in mobile/locales.js
#>
param(
    [switch]$StrictExitCode
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ComponentsDir = Join-Path $RepoRoot "web\src\components"
$Violations = 0

Write-Host "=== OpenPrimer 9-Language i18n & Zero-Hardcoding Audit ===" -ForegroundColor Cyan

# I1: Hardcoded language branches in components
$langHardcodeHits = @()
if (Test-Path $ComponentsDir) {
    $files = Get-ChildItem -Path $ComponentsDir -Recurse -Include *.ts,*.tsx -File
    foreach ($f in $files) {
        $hits = Select-String -Path $f.FullName -Pattern "\b(language|lang)\s*===?\s*['""](FR|EN|ES|DE|ZH|PT|AR|HI|UR|fr|en|es|de|zh|pt|ar|hi|ur)['""]|\bconst\s+is(FR|EN|ES|DE|ZH)\b"
        if ($hits) { $langHardcodeHits += $hits }
    }
}
if ($langHardcodeHits.Count -eq 0) {
    Write-Host "[PASS] I1: Zero hardcoded language checks in web/src/components/." -ForegroundColor Green
} else {
    Write-Host "[FAIL] I1: Found $($langHardcodeHits.Count) hardcoded language checks in web/src/components/:" -ForegroundColor Red
    $langHardcodeHits | Select-Object -First 25 | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" }
    $Violations += $langHardcodeHits.Count
}

# I2: 9-language key parity in web STATIC_UI_STRINGS
Write-Host "[INFO] I2: Checking 9-language parity in web/src/lib/translations.ts..." -ForegroundColor Cyan
$webParityScript = @"
import { STATIC_UI_STRINGS } from '$($RepoRoot.Replace('\', '/'))/web/src/lib/translations';
const langs = ['EN', 'FR', 'ES', 'DE', 'ZH', 'PT', 'AR', 'HI', 'UR'] as const;
const baseKeys = new Set(Object.keys((STATIC_UI_STRINGS as Record<string, Record<string, string>>).EN || {}));
let errors = 0;
console.log('Base EN key count: ' + baseKeys.size);
for (const lang of langs) {
  const dict = (STATIC_UI_STRINGS as Record<string, Record<string, string>>)[lang];
  if (!dict) {
    console.error('[FAIL] Missing language bundle: ' + lang);
    errors++;
    continue;
  }
  const keys = new Set(Object.keys(dict));
  const missing = [...baseKeys].filter(k => !keys.has(k));
  const extra = [...keys].filter(k => !baseKeys.has(k));
  if (missing.length > 0 || extra.length > 0) {
    console.error('[FAIL] ' + lang + ': ' + keys.size + ' keys (missing: ' + missing.length + ', extra: ' + extra.length + ')');
    if (missing.length > 0) console.error('  Sample missing: ' + missing.slice(0, 10).join(', '));
    errors += missing.length + extra.length;
  } else {
    console.log('[PASS] ' + lang + ': ' + keys.size + '/' + baseKeys.size + ' keys matched.');
  }
}
process.exit(errors > 0 ? 1 : 0);
"@
Push-Location (Join-Path $RepoRoot "web")
try {
    $tmpWeb = Join-Path $env:TEMP "openprimer_i18n_web_check.ts"
    [System.IO.File]::WriteAllText($tmpWeb, $webParityScript, (New-Object System.Text.UTF8Encoding($false)))
    & npx tsx $tmpWeb
    if ($LASTEXITCODE -ne 0) { $Violations++ }
    Remove-Item -Force $tmpWeb -ErrorAction SilentlyContinue
} finally {
    Pop-Location
}

# I3: 9-language key parity in mobile/locales.js
Write-Host "[INFO] I3: Checking 9-language parity in mobile/locales.js..." -ForegroundColor Cyan
$mobileParityScript = @"
import { LOCALIZED_STRINGS } from 'file:///$($RepoRoot.Replace('\', '/'))/mobile/locales.js';
const langs = ['EN', 'FR', 'ES', 'DE', 'ZH', 'PT', 'AR', 'HI', 'UR'];
const baseKeys = new Set(Object.keys(LOCALIZED_STRINGS.EN || {}));
let errors = 0;
console.log('Mobile EN key count: ' + baseKeys.size);
for (const lang of langs) {
  const dict = LOCALIZED_STRINGS[lang];
  if (!dict) {
    console.error('[FAIL] Mobile missing language: ' + lang);
    errors++;
    continue;
  }
  const keys = new Set(Object.keys(dict));
  const missing = [...baseKeys].filter(k => !keys.has(k));
  if (missing.length > 0) {
    console.error('[FAIL] Mobile ' + lang + ': missing ' + missing.join(', '));
    errors += missing.length;
  } else {
    console.log('[PASS] Mobile ' + lang + ': ' + keys.size + '/' + baseKeys.size + ' keys matched.');
  }
}
process.exit(errors > 0 ? 1 : 0);
"@
Push-Location (Join-Path $RepoRoot "web")
try {
    $tmpMob = Join-Path $env:TEMP "openprimer_i18n_mobile_check.mjs"
    [System.IO.File]::WriteAllText($tmpMob, $mobileParityScript, (New-Object System.Text.UTF8Encoding($false)))
    & node $tmpMob
    if ($LASTEXITCODE -ne 0) { $Violations++ }
    Remove-Item -Force $tmpMob -ErrorAction SilentlyContinue
} finally {
    Pop-Location
}

Write-Host "=== Summary: $Violations total i18n issue(s) ===" -ForegroundColor Cyan
if ($StrictExitCode -and $Violations -gt 0) { exit 1 }
exit 0
