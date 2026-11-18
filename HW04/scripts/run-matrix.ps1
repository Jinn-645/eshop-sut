#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
Push-Location (Join-Path $PSScriptRoot '..')
$variables = 'STUDENT_ID','MATRIX_JSON','PLAYWRIGHT_HTML_OUTPUT_DIR','PLAYWRIGHT_RESULTS_DIR','RUN_TIMESTAMP'
$previous = @{}
foreach ($key in $variables) { $previous[$key] = [Environment]::GetEnvironmentVariable($key) }
try {
    $env:STUDENT_ID = '23120393'
    $batch = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
    $logs = (New-Item -ItemType Directory -Path "evidence/runs/$batch").FullName
    $reports = (Resolve-Path reports).Path
    $cli = (Resolve-Path 'node_modules/@playwright/test/cli.js').Path
    foreach ($feature in 'fr04-profile','fr09-coupon','fr15-products') {
        foreach ($browser in 'chromium','firefox','webkit') {
            $name = "$feature-$browser"
            $env:MATRIX_JSON = "$logs/$name.json"
            $env:PLAYWRIGHT_HTML_OUTPUT_DIR = "$reports/$name"
            $env:PLAYWRIGHT_RESULTS_DIR = "$logs/$name"
            $env:RUN_TIMESTAMP = [DateTimeOffset]::Now.ToString('yyyy-MM-ddTHH:mm:sszzz')
            Write-Host "Running $name"
            & node $cli test "tests/$feature.spec.ts" "--project=$browser" --workers=1 *> "$logs/$name.log"
            $exitCode = $LASTEXITCODE
            Set-Content "$logs/$name.exit" -Value $exitCode
        }
    }
    & node scripts/summarize-matrix.cjs $logs
    exit $LASTEXITCODE
} finally {
    foreach ($key in $variables) { [Environment]::SetEnvironmentVariable($key, $previous[$key]) }
    Pop-Location
}
