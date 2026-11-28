#!/usr/bin/env pwsh
param([switch]$DatabaseOnly)
$ErrorActionPreference = 'Stop'

$repoRoot = (Get-Item (Join-Path $PSScriptRoot '../..')).FullName
$envFile = Join-Path $repoRoot 'infra/.env'
$composeFile = Join-Path $repoRoot 'infra/compose.yaml'
$databaseName = 'portfolio-sandeep'

if (-not (Test-Path -LiteralPath $envFile)) {
    throw 'infra/.env is missing. Copy infra/.env.example to infra/.env and set a local-only POSTGRES_PASSWORD.'
}

$userLine = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^\s*POSTGRES_USER=' } | Select-Object -First 1
$databaseUser = if ($userLine) { ($userLine -replace '^\s*POSTGRES_USER=', '').Trim() } else { 'portfolio_user' }
if ($databaseUser -notmatch '^[A-Za-z_][A-Za-z0-9_]*$') {
    throw 'POSTGRES_USER in infra/.env must be a simple PostgreSQL role name.'
}

$composeArgs = @('compose', '--env-file', $envFile, '-f', $composeFile)
$previousPostgresDb = $env:POSTGRES_DB
$env:POSTGRES_DB = $databaseName
try {
& docker @composeArgs up -d db
if ($LASTEXITCODE -ne 0) { throw 'Could not start the PostgreSQL 18 container.' }

$ready = $false
for ($attempt = 0; $attempt -lt 45; $attempt++) {
    & docker @composeArgs exec -T db pg_isready -U $databaseUser -d postgres *> $null
    if ($LASTEXITCODE -eq 0) {
        $ready = $true
        break
    }
    Start-Sleep -Seconds 1
}
if (-not $ready) { throw 'PostgreSQL did not become ready within 45 seconds.' }

$probeSql = "SELECT 1 FROM pg_database WHERE datname = '$databaseName'"
$databaseExists = & docker @composeArgs exec -T db psql -U $databaseUser -d postgres -tAc $probeSql
if ($LASTEXITCODE -ne 0) { throw 'Could not check for the portfolio database.' }

if (($databaseExists | Out-String).Trim() -ne '1') {
    & docker @composeArgs exec -T db psql -v ON_ERROR_STOP=1 -U $databaseUser -d postgres -c 'CREATE DATABASE "portfolio-sandeep"'
    if ($LASTEXITCODE -ne 0) { throw 'Could not create database portfolio-sandeep.' }
    Write-Host 'Created database portfolio-sandeep.'
} else {
    Write-Host 'Database portfolio-sandeep already exists.'
}

if (-not $DatabaseOnly) {
    & docker @composeArgs up -d --build backend
    if ($LASTEXITCODE -ne 0) { throw 'Database is ready, but the backend did not start.' }
    Write-Host 'Backend started. Flyway applies schema migrations on startup.'
    & docker @composeArgs ps
} else {
    Write-Host 'Database is ready. Start the backend natively; Flyway applies migrations on startup.'
}
} finally {
if ($null -eq $previousPostgresDb) {
    Remove-Item Env:POSTGRES_DB -ErrorAction SilentlyContinue
} else {
    $env:POSTGRES_DB = $previousPostgresDb
}
}
