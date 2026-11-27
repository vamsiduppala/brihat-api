<#
  One-command deploy: push changed files to GitHub -> Render rebuilds -> wait -> verify live.

    .\deploy.ps1              deploy, wait for the new build, run the live checks
    .\deploy.ps1 -DryRun      show what would be pushed, push nothing
    .\deploy.ps1 -NoWait      push and return immediately
    .\deploy.ps1 -ResetToken  forget the stored GitHub token and ask again

  The GitHub token is asked for once (hidden typing) and stored encrypted with Windows DPAPI in
  %APPDATA%\brihat-deploy\github-token.xml. Only your Windows account on this PC can decrypt it.
#>
param([switch]$DryRun, [switch]$NoWait, [switch]$NoVerify, [switch]$ResetToken, [switch]$SetHook)
$ErrorActionPreference = 'Stop'

$store = Join-Path $env:APPDATA 'brihat-deploy\github-token.xml'
if ($ResetToken -and (Test-Path $store)) { Remove-Item $store -Force; Write-Host 'Stored token removed.' }

if (-not (Test-Path $store)) {
  Write-Host 'GitHub token needed once. It must have Contents: Read and write on the brihat-api repo.'
  $secure = Read-Host -AsSecureString 'Paste GitHub token (hidden)'
  New-Item -ItemType Directory -Force (Split-Path $store) | Out-Null
  $secure | Export-Clixml -Path $store
  Write-Host "Token stored encrypted at $store"
}
$secure = Import-Clixml -Path $store
$plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))

# Render Deploy Hook (Settings > Deploy Hook): stored the same way. Optional; set with -SetHook.
$hookStore = Join-Path $env:APPDATA 'brihat-deploy\render-hook.xml'
if ($SetHook) {
  $h = Read-Host -AsSecureString 'Paste Render Deploy Hook URL (hidden)'
  $h | Export-Clixml -Path $hookStore
  Write-Host "Deploy hook stored encrypted at $hookStore"
}
$hookPlain = $null
if (Test-Path $hookStore) {
  $hs = Import-Clixml -Path $hookStore
  $hookPlain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($hs))
}

$nodeArgs = @(Join-Path $PSScriptRoot 'scripts\deploy.mjs')
if ($DryRun) { $nodeArgs += '--dry-run' }
if ($NoWait) { $nodeArgs += '--no-wait' }
if ($NoVerify) { $nodeArgs += '--no-verify' }

# The token lives only in this process's environment for the duration of the run.
$env:GITHUB_TOKEN = $plain
if ($hookPlain) { $env:RENDER_DEPLOY_HOOK = $hookPlain }
try { & node @nodeArgs; $code = $LASTEXITCODE }
finally {
  Remove-Item Env:GITHUB_TOKEN, Env:RENDER_DEPLOY_HOOK -ErrorAction SilentlyContinue
  $plain = $null; $hookPlain = $null
}
exit $code
