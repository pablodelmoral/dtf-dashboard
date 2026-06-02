# Push update
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Metric cards: rolling 7-day / 30-day windows instead of calendar month"

Write-Host "→ git push" -ForegroundColor Cyan
git push

Write-Host ""
Write-Host "Pushed. Vercel auto-redeploys." -ForegroundColor Green
Read-Host "Press Enter to close"
