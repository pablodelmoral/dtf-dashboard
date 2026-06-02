# Push dtf-dashboard to github.com/pablodelmoral/dtf-dashboard
# Right-click → "Run with PowerShell"  (or run from a PS prompt)
# If GitHub asks for credentials: username = pablodelmoral, password = PAT
# (Settings → Developer settings → Personal access tokens → "repo" scope)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ Cleaning any leftover .git..." -ForegroundColor Cyan
if (Test-Path .git) { Remove-Item -Recurse -Force .git }

Write-Host "→ git init -b main" -ForegroundColor Cyan
git init -b main

Write-Host "→ git config (local, this repo only)" -ForegroundColor Cyan
git config user.email "info@serigraphieexpress.com"
git config user.name  "Pablo del Moral"

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Initial scaffold: Next.js 15 + Tremor dashboard against Supabase

- Home page: metric cards (today / month / avg / white-ink share) + recent jobs table
- Job detail page: cost breakdown, ink-by-color bar chart, print history table
- Anon read-only access to print_jobs_with_costs view, print_costing_logs, print_job_events
- Tailwind + Tremor styling, tabular nums on cost columns"

Write-Host "→ git remote add origin..." -ForegroundColor Cyan
git remote add origin https://github.com/pablodelmoral/dtf-dashboard.git

Write-Host "→ git push -u origin main" -ForegroundColor Cyan
git push -u origin main

Write-Host ""
Write-Host "Pushed. Now: https://vercel.com/new → import pablodelmoral/dtf-dashboard" -ForegroundColor Green
Write-Host "Add env vars NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before deploy." -ForegroundColor Green
Read-Host "Press Enter to close"
