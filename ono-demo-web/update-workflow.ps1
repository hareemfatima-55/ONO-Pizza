# Reloads the n8n workflow and its settings after an update.
# Safe to run again. Run it from this folder:  .\update-workflow.ps1
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

Write-Host "Restarting n8n with the new settings..."
docker compose up -d n8n
if ($LASTEXITCODE -ne 0) {
  Write-Host "docker compose failed. Is Docker Desktop open and showing 'Engine running'?" -ForegroundColor Red
  exit 1
}

$ok = $false
for ($i = 0; $i -lt 30; $i++) {
  try {
    Invoke-WebRequest -Uri "http://localhost:5678/healthz" -UseBasicParsing -TimeoutSec 3 | Out-Null
    $ok = $true
    break
  } catch {
    Start-Sleep -Seconds 3
  }
}
if (-not $ok) {
  Write-Host "n8n did not start. Run: docker compose logs n8n --tail 30" -ForegroundColor Red
  exit 1
}

Write-Host "Loading the updated workflow..."
docker compose cp n8n-chatwoot-autoreply.json n8n:/tmp/wf.json
docker compose exec -T n8n n8n import:workflow --input=/tmp/wf.json
if ($LASTEXITCODE -ne 0) {
  Write-Host "n8n could not import the workflow by itself. In n8n use the menu > Import from file and pick n8n-chatwoot-autoreply.json, then Publish it." -ForegroundColor Yellow
  exit 1
}

# Turn it on. Newer n8n versions use publish:workflow, older ones update:workflow.
docker compose exec -T n8n n8n publish:workflow --id=onochatreply01 *> $null
if ($LASTEXITCODE -ne 0) {
  docker compose exec -T n8n n8n update:workflow --id=onochatreply01 --active=true *> $null
}
docker compose restart n8n | Out-Null

Write-Host ""
Write-Host "Done. Open http://localhost:5678 and check that 'ONO ordering bot' shows Published." -ForegroundColor Green
