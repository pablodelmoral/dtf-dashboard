# Push waste-multiplier + refill log workflow
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "→ git add ." -ForegroundColor Cyan
git add .

Write-Host "→ git commit" -ForegroundColor Cyan
git commit -m "Add waste multiplier + refill log with auto-calibration

- consumables.waste_multiplier + baseline_set_at columns
- consumable_refills table with implied_waste_multiplier per event
- log_consumable_refill RPC: rolls in new stock, updates baseline, recalcs
  multiplier from rolling avg of last 5 calibrated refills
- consumable_forecast view applies multiplier to burn rate AND computes
  effective_stock (baseline minus consumption since baseline)
- Inventory page: two stock columns (effective + baseline), editable waste mult,
  inline 'Log refill' modal, recent refills history table"

Write-Host "→ git push" -ForegroundColor Cyan
git push

Write-Host ""
Write-Host "Pushed. Vercel auto-redeploys." -ForegroundColor Green
Read-Host "Press Enter to close"
