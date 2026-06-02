# Push the next fix
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Annotate BarList valueFormatter param + drop unused PrintJob import"

Write-Host "→ git push" -ForegroundColor Cyan
git push

Write-Host ""
Write-Host "Pushed. Vercel will auto-redeploy from the new commit." -ForegroundColor Green
Read-Host "Press Enter to close"
