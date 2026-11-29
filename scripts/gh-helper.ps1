<#
.SYNOPSIS
  Helper script for GitHub CLI execution using Git Credential Manager credentials.
.EXAMPLE
  .\scripts\gh-helper.ps1 pr list
  .\scripts\gh-helper.ps1 pr create --base main --head my-branch ...
  .\scripts\gh-helper.ps1 pr checks 1
  .\scripts\gh-helper.ps1 pr merge 1 --merge
#>
param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$GhArgs
)

if (-not $env:GH_TOKEN) {
  $cred = $null
  $bashPath = "C:\Program Files\Git\bin\bash.exe"
  if (Test-Path $bashPath) {
    $cred = & $bashPath -c "printf 'protocol=https\nhost=github.com\n\n' | git credential fill 2>/dev/null"
  } else {
    $cred = "protocol=https`nhost=github.com`n`n" | git credential fill
  }
  $token = ($cred | Where-Object { $_ -match '^password=(.+)$' } | ForEach-Object { $Matches[1] })
  if ($token) {
    $env:GH_TOKEN = $token
  }
}

$ghExe = "C:\Program Files\GitHub CLI\gh.exe"
if (-not (Test-Path $ghExe)) {
  $ghCmd = Get-Command gh -ErrorAction SilentlyContinue
  if ($ghCmd) {
    $ghExe = $ghCmd.Source
  } else {
    Write-Error "GitHub CLI (gh.exe) is not installed or not in PATH."
    exit 1
  }
}

& $ghExe @GhArgs
