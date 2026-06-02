# Push the deps fix to GitHub
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Pin to Next.js 14 + React 18 stable (was stale React 19 RC)"

Write-Host "→ git push" -ForegroundColor Cyan
git push

Write-Host ""
Write-Host "Pushed. Vercel will auto-redeploy from the new commit." -ForegroundColor Green
Read-Host "Press Enter to close"
