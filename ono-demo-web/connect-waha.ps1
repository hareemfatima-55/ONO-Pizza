# Links WAHA's built-in Chatwoot app to the "ONO WhatsApp" inbox that setup.ps1 created.
# setup.ps1 runs this for you. Run it again by hand after you have scanned the QR code:
#   .\connect-waha.ps1
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot
$infoFile = Join-Path $PSScriptRoot "chatwoot-info.json"
if (-not (Test-Path $infoFile)) { Write-Host "chatwoot-info.json is missing. Run .\setup.ps1 first." -ForegroundColor Red; exit 1 }
$info = Get-Content $infoFile -Raw | ConvertFrom-Json

$key = $null
foreach ($line in [IO.File]::ReadAllLines((Join-Path $PSScriptRoot ".env"))) {
  if ($line -match "^WAHA_API_KEY=(.*)$") { $key = $Matches[1] }
}
if (-not $key) { Write-Host "WAHA_API_KEY is missing in .env. Run .\setup.ps1 first." -ForegroundColor Red; exit 1 }

$appId = "chatwoot-default"
$body = @{
  id      = $appId
  session = "default"
  app     = "chatwoot"
  enabled = $true
  config  = @{
    # WAHA reaches Chatwoot over the Docker network, not through the tunnel.
    url             = "http://chatwoot:3000"
    accountId       = [int]$info.accountId
    accountToken    = $info.accountToken
    inboxId         = [int]$info.inboxId
    inboxIdentifier = $info.inboxIdentifier
    locale          = "en-US"
  }
} | ConvertTo-Json -Depth 5

$headers = @{ "X-Api-Key" = $key }
try {
  Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/apps" -Headers $headers -ContentType "application/json" -Body $body | Out-Null
  Write-Host "WAHA is linked to Chatwoot (inbox 'ONO WhatsApp')." -ForegroundColor Green
} catch {
  try {
    # Already exists (script run before): update it instead
    Invoke-RestMethod -Method Put -Uri "http://localhost:3001/api/apps/$appId" -Headers $headers -ContentType "application/json" -Body $body | Out-Null
    Write-Host "WAHA link updated." -ForegroundColor Green
  } catch {
    Write-Host "Could not link WAHA to Chatwoot yet: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "Open http://localhost:3001/dashboard, start the 'default' session and scan the QR, then run .\connect-waha.ps1 again."
  }
}
