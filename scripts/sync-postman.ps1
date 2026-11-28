# Synchronize Postman Collection from contracts/openapi.yaml
$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
deno run -A "$ScriptDir/sync-postman.ts"
