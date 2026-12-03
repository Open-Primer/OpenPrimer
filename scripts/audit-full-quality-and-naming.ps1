<#
.SYNOPSIS
    OpenPrimer Full Code Quality, Repo Hygiene & Static Analysis Audit (Windows PowerShell).
.DESCRIPTION
    Enforces AGENTS.md quality & hygiene invariants:
      Q1 - Zero temporary/pollution files at repository root or web/ root
      Q2 - Strict .ps1 / .sh parity for audit scripts in scripts/
      Q3 - TypeScript strict typecheck (tsc --noEmit)
      Q4 - Dead code & unused exports scan (knip)
      Q5 - Duplicate code scan (jscpd)
#>
param(
    [switch]$StrictExitCode
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$WebDir = Join-Path $RepoRoot "web"
$Violations = 0

Write-Host "=== OpenPrimer Full Code Quality & Hygiene Audit ===" -ForegroundColor Cyan

# Q1: Repo & web root pollution check
$pollutionPatterns = @(
    (Join-Path $RepoRoot "*.js"),
    (Join-Path $RepoRoot "*.ts"),
    (Join-Path $WebDir "failed_mdx_*.md"),
    (Join-Path $WebDir "generation_*.txt"),
    (Join-Path $WebDir "*.tar.gz")
)
$pollution = @()
foreach ($pat in $pollutionPatterns) {
    $pollution += Get-ChildItem -Path $pat -File -ErrorAction SilentlyContinue
}
if ($pollution.Count -eq 0) {
    Write-Host "[PASS] Q1: Zero root/web pollution files found." -ForegroundColor Green
} else {
    Write-Host "[FAIL] Q1: Found $($pollution.Count) pollution files:" -ForegroundColor Red
    $pollution | ForEach-Object { Write-Host "  $($_.FullName)" }
    $Violations += $pollution.Count
}

# Q2: Multi-OS script parity for audit-*.ps1 / .sh
$auditPs1 = Get-ChildItem -Path $PSScriptRoot -Filter "audit-*.ps1" -File
$missingSh = @()
foreach ($ps in $auditPs1) {
    $sh = [System.IO.Path]::ChangeExtension($ps.FullName, ".sh")
    if (-not (Test-Path $sh)) { $missingSh += $sh }
}
if ($missingSh.Count -eq 0) {
    Write-Host "[PASS] Q2: 100% .ps1/.sh parity across audit scripts." -ForegroundColor Green
} else {
    Write-Host "[FAIL] Q2: Missing .sh counterparts:" -ForegroundColor Red
    $missingSh | ForEach-Object { Write-Host "  $_" }
    $Violations += $missingSh.Count
}

Push-Location $WebDir
try {
    # Q3: TypeScript typecheck
    Write-Host "[INFO] Q3: Running TypeScript strict typecheck (tsc --noEmit)..." -ForegroundColor Cyan
    & npm run typecheck
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[PASS] Q3: TypeScript typecheck passed." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] Q3: TypeScript typecheck failed." -ForegroundColor Red
        $Violations++
    }

    # Q4: Knip dead code scan
    Write-Host "[INFO] Q4: Running knip dead code & unused export scan..." -ForegroundColor Cyan
    & npm run audit:dead-code
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[PASS] Q4: knip reported zero dead code." -ForegroundColor Green
    } else {
        Write-Host "[WARN] Q4: knip detected unused files/exports/dependencies (review above)." -ForegroundColor Yellow
        $Violations++
    }

    # Q5: jscpd duplication scan
    Write-Host "[INFO] Q5: Running jscpd duplicate code scan..." -ForegroundColor Cyan
    & npm run audit:duplication
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[PASS] Q5: jscpd within duplication threshold." -ForegroundColor Green
    } else {
        Write-Host "[WARN] Q5: jscpd exceeded duplication threshold." -ForegroundColor Yellow
        $Violations++
    }
} finally {
    Pop-Location
}

Write-Host "=== Summary: $Violations total check failure(s) ===" -ForegroundColor Cyan
if ($StrictExitCode -and $Violations -gt 0) { exit 1 }
exit 0
