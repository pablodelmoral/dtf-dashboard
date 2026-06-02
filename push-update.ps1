# Push fix for client/server component boundary
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Extract ink chart into 'use client' component (fixes server-component function-prop error)"

Write-Host "→ git push" -ForegroundColor Cyan
git push

Write-Host ""
Write-Host "Pushed. Vercel auto-redeploys." -ForegroundColor Green
Read-Host "Press Enter to close"
