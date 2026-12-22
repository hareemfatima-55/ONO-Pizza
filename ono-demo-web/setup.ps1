# One-command setup for the ONO chat demo (Windows PowerShell).
# Run from this folder:   .\setup.ps1
# If PowerShell blocks it:   Set-ExecutionPolicy -Scope Process Bypass   (then run it again)
#
# It asks for a few things (ngrok authtoken, your email, optionally a Gemini key and your own
# WhatsApp number), then does the rest: starts everything, creates the Chatwoot account, website
# chat, WhatsApp inbox, token and n8n webhook, loads the ordering bot into n8n, and fills in the
# ONO Pizza settings. Safe to run again (run it again after updating the files).
param(
  # Folder of the ONO Pizza client. Default: ..\ono-pizza-mern\client next to this folder.
  [string] $PizzaClient = ""
)

$ErrorActionPreference = "Continue"   # native commands print to stderr; we check exit codes ourselves
Set-Location $PSScriptRoot
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)   # .env must not start with a BOM

function Step($text) { Write-Host ""; Write-Host "== $text" -ForegroundColor Cyan }
function Fail($text) { Write-Host ""; Write-Host "STOPPED: $text" -ForegroundColor Red; exit 1 }

function Get-EnvValue($file, $key) {
  if (-not (Test-Path $file)) { return $null }
  foreach ($line in [IO.File]::ReadAllLines($file)) {
    if ($line -match "^\s*$([regex]::Escape($key))=(.*)$") { return $Matches[1] }
  }
  return $null
}

function Set-EnvValue($file, $key, $value) {
  $text = ""
  if (Test-Path $file) { $text = [IO.File]::ReadAllText($file) }
  $pattern = "(?m)^$([regex]::Escape($key))=.*$"
  $line = "$key=$value"
  if ($text -match $pattern) {
    $text = [regex]::Replace($text, $pattern, { param($m) $line })
  } else {
    if ($text.Length -gt 0 -and -not $text.EndsWith("`n")) { $text += "`r`n" }
    $text += $line + "`r`n"
  }
  [IO.File]::WriteAllText($file, $text, $Utf8NoBom)
}

function New-Secret($bytes) {
  $b = New-Object byte[] $bytes
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($b)
  return (($b | ForEach-Object { $_.ToString("x2") }) -join "")
}

function Wait-Http($url, $minutes, $label) {
  $deadline = (Get-Date).AddMinutes($minutes)
  while ((Get-Date) -lt $deadline) {
    try {
      Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5 | Out-Null
      return $true
    } catch {
      # Any HTTP answer (even 404) means the server is up. Only a refused connection means "not yet".
      if ($_.Exception.Response) { return $true }
    }
    Write-Host "   waiting for $label ..."
    Start-Sleep -Seconds 10
  }
  return $false
}

# ---------------------------------------------------------------- 1. Docker
Step "1/8 Checking Docker"
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  Fail "Docker is not running. Install it with: winget install Docker.DockerDesktop (then restart), or open Docker Desktop and wait until it says it is running. Then run .\setup.ps1 again."
}

# ---------------------------------------------------------------- 2. Memory limit for Docker
Step "2/8 Memory limit for Docker"
$wslFile = Join-Path $env:USERPROFILE ".wslconfig"
if (-not (Test-Path $wslFile)) {
  $ramGb = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
  $limit = if ($ramGb -ge 15) { "8GB" } else { "5GB" }
  $conf = [IO.File]::ReadAllText((Join-Path $PSScriptRoot ".wslconfig")) -replace "memory=\d+GB", "memory=$limit"
  [IO.File]::WriteAllText($wslFile, $conf, $Utf8NoBom)
  Write-Host "Saved $wslFile (limit $limit, laptop has about $ramGb GB)."
  Write-Host ""
  Write-Host "ONE-TIME RESTART NEEDED: run  wsl --shutdown  , open Docker Desktop again, wait until it runs, then run .\setup.ps1 again." -ForegroundColor Yellow
  exit 0
} else {
  Write-Host "Already set up ($wslFile)."
}

# ---------------------------------------------------------------- 3. Your details
Step "3/8 Your details"
$envFile = Join-Path $PSScriptRoot ".env"
if (-not (Test-Path $envFile)) {
  # First time on this folder: create .env with fresh passwords for the local stack
  $d = Read-Host "Your ngrok dev domain without https:// (press Enter for darkening-preplan-empathic.ngrok-free.dev)"
  if (-not $d) { $d = "darkening-preplan-empathic.ngrok-free.dev" }
  $fresh = @(
    "NGROK_AUTHTOKEN=PASTE_YOUR_NGROK_AUTHTOKEN",
    "NGROK_DOMAIN=$d",
    "CHATWOOT_API_TOKEN=",
    "SECRET_KEY_BASE=$(New-Secret 64)",
    "POSTGRES_PASSWORD=$(New-Secret 12)",
    "REDIS_PASSWORD=$(New-Secret 12)"
  )
  [IO.File]::WriteAllLines($envFile, $fresh, $Utf8NoBom)
}
$token = Get-EnvValue $envFile "NGROK_AUTHTOKEN"
if (-not $token -or $token -like "PASTE*") {
  Write-Host "Get your authtoken at https://dashboard.ngrok.com/get-started/your-authtoken"
  $secure = Read-Host "Paste your ngrok authtoken (it stays hidden)" -AsSecureString
  $token = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
  if (-not $token) { Fail "No authtoken entered." }
  Set-EnvValue $envFile "NGROK_AUTHTOKEN" $token
}
$domain = Get-EnvValue $envFile "NGROK_DOMAIN"
if (-not $domain -or $domain -like "your-name*") { Fail "Open .env and set NGROK_DOMAIN to your ngrok dev domain (without https://), then run again." }
Write-Host "Public address: https://$domain"

$loginFile = Join-Path $PSScriptRoot "chatwoot-login.txt"
if (Test-Path $loginFile) {
  $adminEmail = (Select-String -Path $loginFile -Pattern "^Email: (.+)$").Matches[0].Groups[1].Value
  $adminPass  = (Select-String -Path $loginFile -Pattern "^Password: (.+)$").Matches[0].Groups[1].Value
  Write-Host "Using the Chatwoot login saved in chatwoot-login.txt ($adminEmail)."
} else {
  $adminEmail = Read-Host "Your email (used as the Chatwoot login)"
  if ($adminEmail -notmatch "^[^@\s]+@[^@\s]+\.[^@\s]+$") { Fail "That does not look like an email address." }
  $alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  $adminPass = (-join (1..14 | ForEach-Object { $alphabet[(Get-Random -Maximum $alphabet.Length)] })) + "a1!A"
}

# Where is the ONO Pizza site? (its server folder sits next to the client folder)
if (-not $PizzaClient) { $PizzaClient = Join-Path (Split-Path $PSScriptRoot -Parent) "ono-pizza-mern\client" }
$pizzaServerEnv = Join-Path (Split-Path $PizzaClient -Parent) "server\.env"

# Keys that connect the pieces (made once, kept in .env)
foreach ($k in @("BOT_API_KEY", "WAHA_API_KEY", "WAHA_DASHBOARD_PASSWORD")) {
  if (-not (Get-EnvValue $envFile $k)) { Set-EnvValue $envFile $k (New-Secret 16) }
}

# Your own WhatsApp number: gets a message for every new order (optional)
if ($null -eq (Get-EnvValue $envFile "OWNER_WHATSAPP")) {
  $own = Read-Host "Your OWN WhatsApp number for new-order alerts, with country code, like 923001234567 (press Enter to skip)"
  Set-EnvValue $envFile "OWNER_WHATSAPP" (($own -replace "\D", ""))
}

# Gemini key for the chat brain (optional, kept only in the ONO Pizza server .env)
if (Test-Path $pizzaServerEnv) {
  $botKey = Get-EnvValue $envFile "BOT_API_KEY"
  Set-EnvValue $pizzaServerEnv "BOT_API_KEY" $botKey
  $gem = Get-EnvValue $pizzaServerEnv "GEMINI_API_KEY"
  if (-not $gem) {
    Write-Host "Free Gemini key: https://aistudio.google.com/apikey  (use test chats only; Google may learn from free-tier data)"
    $secureGem = Read-Host "Paste your Gemini API key (hidden; press Enter to skip for now)" -AsSecureString
    $gem = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureGem)).Trim()
    if ($gem) { Set-EnvValue $pizzaServerEnv "GEMINI_API_KEY" $gem }
  }
  if (-not (Get-EnvValue $pizzaServerEnv "GEMINI_API_KEY")) {
    Write-Host "No Gemini key yet: the bot will say a team member will reply. Add GEMINI_API_KEY to $pizzaServerEnv later and restart the site." -ForegroundColor Yellow
  }
} else {
  Write-Host "Could not find the ONO Pizza server .env at $pizzaServerEnv. Run again with -PizzaClient pointing to your client folder." -ForegroundColor Yellow
}

# ---------------------------------------------------------------- 4. Start everything
Step "4/8 Starting Chatwoot, n8n and ngrok (first time downloads about 3 GB, be patient)"
docker compose up -d
if ($LASTEXITCODE -ne 0) { Fail "docker compose up failed. Scroll up for the reason (often a wrong authtoken or no internet)." }
if (-not (Wait-Http "http://localhost:3000/api" 20 "Chatwoot")) { Fail "Chatwoot did not start in 20 minutes. Run: docker compose logs chatwoot chatwoot-init" }

# ---------------------------------------------------------------- 5. Chatwoot account, website chat, token, webhook
Step "5/8 Creating the Chatwoot account, website chat, WhatsApp inbox and n8n webhook"
docker compose cp bootstrap-chatwoot.rb chatwoot:/tmp/bootstrap-chatwoot.rb
$out = docker compose exec -T `
  -e "ONO_ADMIN_EMAIL=$adminEmail" -e "ONO_ADMIN_PASSWORD=$adminPass" `
  -e "ONO_SITE_URL=http://localhost:5173" `
  chatwoot bundle exec rails runner /tmp/bootstrap-chatwoot.rb 2>&1 | ForEach-Object { "$_" }
$resultLine = $out | Where-Object { $_ -like "ONO_RESULT *" } | Select-Object -Last 1
if (-not $resultLine) {
  $out | Select-Object -Last 25 | ForEach-Object { Write-Host $_ }
  Fail "The Chatwoot setup step failed (messages above). Please send me those lines."
}
$result = ($resultLine -replace "^ONO_RESULT ", "") | ConvertFrom-Json
$websiteToken = $result.website_token
$apiToken = $result.api_token

[IO.File]::WriteAllText($loginFile, "Chatwoot: https://$domain`r`nEmail: $adminEmail`r`nPassword: $adminPass`r`n", $Utf8NoBom)
Set-EnvValue $envFile "CHATWOOT_API_TOKEN" $apiToken

# ---------------------------------------------------------------- 6. n8n bot
Step "6/8 Loading the ordering bot into n8n"
docker compose up -d n8n   # restarts n8n so it sees the new Chatwoot token
if (-not (Wait-Http "http://localhost:5678/healthz" 5 "n8n")) { Fail "n8n did not start. Run: docker compose logs n8n" }
docker compose cp n8n-chatwoot-autoreply.json n8n:/tmp/wf.json
$n8nActivated = $false
docker compose exec -T n8n n8n import:workflow --input=/tmp/wf.json
if ($LASTEXITCODE -ne 0) {
  Write-Host "n8n could not import the workflow by itself. Import n8n-chatwoot-autoreply.json by hand later (n8n menu > Import from file)." -ForegroundColor Yellow
} else {
  # Turn the workflow on. Newer n8n versions use "publish:workflow", older ones "update:workflow".
  docker compose exec -T n8n n8n publish:workflow --id=onochatreply01 *> $null
  if ($LASTEXITCODE -ne 0) {
    docker compose exec -T n8n n8n update:workflow --id=onochatreply01 --active=true *> $null
  }
  $n8nActivated = ($LASTEXITCODE -eq 0)
}
docker compose restart n8n | Out-Null   # CLI changes only take effect after a restart
Wait-Http "http://localhost:5678/healthz" 5 "n8n" | Out-Null

# ---------------------------------------------------------------- 7. WhatsApp (WAHA) link
Step "7/8 Preparing the WhatsApp link (WAHA)"
$info = @{
  accountId       = $result.account_id
  accountToken    = $apiToken
  inboxId         = $result.whatsapp_inbox_id
  inboxIdentifier = $result.whatsapp_inbox_identifier
} | ConvertTo-Json
[IO.File]::WriteAllText((Join-Path $PSScriptRoot "chatwoot-info.json"), $info, $Utf8NoBom)
if (Wait-Http "http://localhost:3001/" 5 "WAHA") {
  & (Join-Path $PSScriptRoot "connect-waha.ps1")
} else {
  Write-Host "WAHA is not answering yet. After it starts, run .\connect-waha.ps1" -ForegroundColor Yellow
}

# ---------------------------------------------------------------- 8. Test page + ONO Pizza site
Step "8/8 Connecting the test page and the ONO Pizza site"
$testPage = Join-Path $PSScriptRoot "chat-test.html"
$html = [IO.File]::ReadAllText($testPage)
$html = $html -replace 'var WEBSITE_TOKEN = "[^"]*";', "var WEBSITE_TOKEN = `"$websiteToken`";"
$html = $html -replace 'var CHATWOOT_URL = "[^"]*";', "var CHATWOOT_URL = `"https://$domain`";"
[IO.File]::WriteAllText($testPage, $html, $Utf8NoBom)
Write-Host "chat-test.html is ready."

if (Test-Path $PizzaClient) {
  $pizzaEnv = Join-Path $PizzaClient ".env"
  Set-EnvValue $pizzaEnv "VITE_CHATWOOT_URL" "https://$domain"
  Set-EnvValue $pizzaEnv "VITE_CHATWOOT_TOKEN" $websiteToken
  Write-Host "ONO Pizza site settings written to $pizzaEnv"
  Write-Host "Restart the site (stop and start npm run dev) so it picks them up."
} else {
  Write-Host "Could not find the ONO Pizza client folder. Run again with:  .\setup.ps1 -PizzaClient C:\path\to\ono-pizza-mern\client" -ForegroundColor Yellow
  Write-Host "Or add these two lines to its .env yourself:"
  Write-Host "  VITE_CHATWOOT_URL=https://$domain"
  Write-Host "  VITE_CHATWOOT_TOKEN=$websiteToken"
}

# ---------------------------------------------------------------- Done
Write-Host ""
Write-Host "DONE." -ForegroundColor Green
Write-Host "  Chatwoot dashboard : https://$domain   (login saved in chatwoot-login.txt; click 'Visit Site' on ngrok's page)"
Write-Host "  Try the chat       : double-click chat-test.html (needs the ONO Pizza server running)"
Write-Host "  n8n                : http://localhost:5678"
Write-Host "  WhatsApp (WAHA)    : http://localhost:3001/dashboard  (user admin, password WAHA_DASHBOARD_PASSWORD in .env)"
Write-Host ""
Write-Host "STILL TO DO BY HAND:" -ForegroundColor Yellow
Write-Host "  1. Open n8n, create the owner account, check the workflow 'ONO ordering bot' is Published/Active."
Write-Host "  2. Restart the ONO Pizza server and site (stop and start npm run dev) so they read the new settings."
Write-Host "  3. WhatsApp: open the WAHA dashboard, start session 'default', scan the QR with the spare SIM's WhatsApp"
Write-Host "     (WhatsApp > Linked devices > Link a device). Then run .\connect-waha.ps1 if it did not finish above."
if (-not $n8nActivated) {
  Write-Host "     (The script could not switch the n8n workflow on by itself; do it in n8n.)" -ForegroundColor Yellow
}
