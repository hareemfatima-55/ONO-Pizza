# Tells Chatwoot to send every new message to n8n.
# Run AFTER Chatwoot is up and you have an access token. Example:
#   .\add-chatwoot-webhook.ps1 -AccountId 1 -Token "YOUR_CHATWOOT_ACCESS_TOKEN"
param(
  [Parameter(Mandatory = $true)] [int]    $AccountId,
  [Parameter(Mandatory = $true)] [string] $Token,
  # n8n is reached over the Docker network by its service name.
  [string] $Url = "http://n8n:5678/webhook/chatwoot"
)

$body = @{
  url           = $Url
  subscriptions = @("message_created")
} | ConvertTo-Json

# Talks to Chatwoot directly on this laptop (port 3000), no tunnel needed.
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:3000/api/v1/accounts/$AccountId/webhooks" `
  -Headers @{ api_access_token = $Token } `
  -ContentType "application/json" -Body $body
