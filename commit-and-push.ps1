# Sin Vim: usa el mensaje de GIT_COMMIT_MSG.txt
# Ejecutar en PowerShell (carpeta del proyecto):
#   powershell -ExecutionPolicy Bypass -File .\commit-and-push.ps1
Set-Location $PSScriptRoot
$ErrorActionPreference = "Continue"

if (-not (git rev-parse --is-inside-work-tree 2>$null)) {
  Write-Host "ERROR: No es un repositorio Git." -ForegroundColor Red
  exit 1
}

if (-not (git config user.name) -or -not (git config user.email)) {
  Write-Host "ERROR: Configura antes: git config user.name \"...\" y git config user.email \"...\"" -ForegroundColor Red
  exit 1
}

git add -A
git commit -F "GIT_COMMIT_MSG.txt"
if ($LASTEXITCODE -ne 0) {
  Write-Host "git commit falló (código $LASTEXITCODE). Si ya existe un commit, prueba solo: git push -u origin main" -ForegroundColor Yellow
  exit $LASTEXITCODE
}

git push -u origin main
