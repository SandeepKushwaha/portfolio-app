# Validate OpenAPI specification using pinned Redocly CLI Docker image
$rootPath = (Get-Item "$PSScriptRoot\..\..").FullName
Write-Host "Validating OpenAPI specification using redocly/cli:2.82.0..." -ForegroundColor Cyan

docker run --rm --mount "type=bind,source=$rootPath,target=/spec,readonly" redocly/cli:2.82.0 lint /spec/contracts/openapi.yaml --config=/spec/.redocly.yaml

if ($LASTEXITCODE -ne 0) {
    Write-Error "OpenAPI validation failed."
    exit $LASTEXITCODE
}
Write-Host "OpenAPI specification is valid." -ForegroundColor Green
