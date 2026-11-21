$ErrorActionPreference = 'Stop'
$updaterScript = Join-Path $PSScriptRoot 'serve.cjs'
$runtimeNode = Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
if (-not (Test-Path -LiteralPath $runtimeNode)) { $runtimeNode = (Get-Command node -ErrorAction Stop).Source }
$normalizedUpdater = $updaterScript.Replace('\', '/')
$existingUpdater = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Replace('\', '/').Contains($normalizedUpdater) }
if (-not $existingUpdater) {
    Start-Process -FilePath $runtimeNode -ArgumentList @('"' + $updaterScript + '"') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $PSScriptRoot 'sync.log') -RedirectStandardError (Join-Path $PSScriptRoot 'sync-errors.log') | Out-Null
}
Start-Process -FilePath 'http://127.0.0.1:8031'
