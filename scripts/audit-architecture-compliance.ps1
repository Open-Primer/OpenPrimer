<#
.SYNOPSIS
    OpenPrimer Architecture & Zero-Defect Compliance Audit (Windows PowerShell).
.DESCRIPTION
    Enforces AGENTS.md architectural invariants:
      R1 - Zero @deprecated annotations in web/src/ and mobile/
      R2 - Zero silent empty catch {} blocks in web/src/
      R3 - Zero 'use client' files importing server-only modules (server-only, pg)
      R4 - dependency-cruiser architecture boundary verification
#>
param(
    [switch]$StrictExitCode
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$WebSrc = Join-Path $RepoRoot "web\src"
$MobileDir = Join-Path $RepoRoot "mobile"
$Violations = 0

Write-Host "=== OpenPrimer Architecture & Zero-Defect Compliance Audit ===" -ForegroundColor Cyan

# R1: Zero @deprecated annotations
$depHits = @()
foreach ($dir in @($WebSrc, $MobileDir)) {
    if (Test-Path $dir) {
        $files = Get-ChildItem -Path $dir -Recurse -Include *.ts,*.tsx,*.js,*.jsx -File |
            Where-Object { $_.FullName -notmatch 'node_modules|\\.next|android' }
        foreach ($f in $files) {
            $matches = Select-String -Path $f.FullName -Pattern '@deprecated\b'
            if ($matches) { $depHits += $matches }
        }
    }
}
if ($depHits.Count -eq 0) {
    Write-Host "[PASS] R1: Zero @deprecated annotations found." -ForegroundColor Green
} else {
    Write-Host "[FAIL] R1: Found $($depHits.Count) @deprecated annotations:" -ForegroundColor Red
    $depHits | Select-Object -First 20 | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" }
    $Violations += $depHits.Count
}

# R2: Zero empty catch {} blocks in web/src
$emptyCatchHits = @()
$tsFiles = Get-ChildItem -Path $WebSrc -Recurse -Include *.ts,*.tsx -File
foreach ($f in $tsFiles) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    if ($content -match 'catch\s*(\([^)]*\))?\s*\{\s*\}') {
        $emptyCatchHits += $f.FullName
    }
}
if ($emptyCatchHits.Count -eq 0) {
    Write-Host "[PASS] R2: Zero silent empty catch {} blocks in web/src." -ForegroundColor Green
} else {
    Write-Host "[WARN] R2: Found $($emptyCatchHits.Count) files with empty catch {} blocks:" -ForegroundColor Yellow
    $emptyCatchHits | Select-Object -First 20 | ForEach-Object { Write-Host "  $_" }
    $Violations += $emptyCatchHits.Count
}

# R3: Zero 'use client' files importing server-only or pg
$clientLeakHits = @()
foreach ($f in $tsFiles) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    if ($content -match "^\s*['""]use client['""]" -and $content -match "from\s+['""](server-only|pg)['""]") {
        $clientLeakHits += $f.FullName
    }
}
if ($clientLeakHits.Count -eq 0) {
    Write-Host "[PASS] R3: Zero client-to-server-only import leaks." -ForegroundColor Green
} else {
    Write-Host "[FAIL] R3: Client components importing server-only/pg:" -ForegroundColor Red
    $clientLeakHits | ForEach-Object { Write-Host "  $_" }
    $Violations += $clientLeakHits.Count
}

# R4: dependency-cruiser check
Write-Host "[INFO] R4: Running dependency-cruiser architecture boundary check..." -ForegroundColor Cyan
Push-Location (Join-Path $RepoRoot "web")
try {
    & npm run audit:arch
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[PASS] R4: dependency-cruiser passed cleanly." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] R4: dependency-cruiser reported violations." -ForegroundColor Red
        $Violations++
    }
} finally {
    Pop-Location
}

Write-Host "=== Summary: $Violations total issue(s) ===" -ForegroundColor Cyan
if ($StrictExitCode -and $Violations -gt 0) { exit 1 }
exit 0
