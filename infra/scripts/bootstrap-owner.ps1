<#
.SYNOPSIS
  Bootstraps the single initial owner account in the local running backend.
.EXAMPLE
  .\infra\scripts\bootstrap-owner.ps1 -Email "owner@kushwaha.dev" -Password "Owner@12345"
#>
param(
  [string]$Email = "owner@kushwaha.dev",
  [string]$Password = "Owner@12345",
  [string]$BaseUrl = "http://localhost:8080"
)

Write-Host "Obtaining CSRF token from $BaseUrl/api/v1/auth/csrf..." -ForegroundColor Cyan
try {
  $csrfResp = Invoke-RestMethod -Uri "$BaseUrl/api/v1/auth/csrf" -Method Get -SessionVariable session
  $csrfToken = $csrfResp.token
  $csrfHeader = if ($csrfResp.headerName) { $csrfResp.headerName } else { "X-CSRF-TOKEN" }
} catch {
  Write-Error "Failed to obtain CSRF token from $BaseUrl. Is the backend container running?"
  exit 1
}

Write-Host "Submitting bootstrap request for owner: $Email..." -ForegroundColor Cyan
$headers = @{
  $csrfHeader = $csrfToken
}
$body = @{
  email = $Email
  password = $Password
}

try {
  $resp = Invoke-WebRequest -Uri "$BaseUrl/api/v1/auth/bootstrap" -Method Post -Headers $headers -Body $body -WebSession $session
  if ($resp.StatusCode -eq 204) {
    Write-Host "Owner account [$Email] successfully bootstrapped!" -ForegroundColor Green
  }
} catch {
  $statusCode = $_.Exception.Response.StatusCode.value__
  if ($statusCode -eq 403) {
    Write-Host "Bootstrap refused: Owner account already provisioned in database." -ForegroundColor Yellow
  } else {
    Write-Error "Bootstrap failed with HTTP status $statusCode : $_"
    exit 1
  }
}
