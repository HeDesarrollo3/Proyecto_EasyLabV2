# Script de Sincronización Segura para Proyecto_EasyLab-v2
# Este script automatiza la verificación y actualización del repositorio general unificado.

$RootPath = $PSScriptRoot
if (-not $RootPath) {
    $RootPath = Get-Location
}

$AppPath = Join-Path $RootPath "EasyLab-V2"
$ApiPath = Join-Path $RootPath "api-easylab-v2"

Write-Host "=== Verificando limpieza de sub-repos ===" -ForegroundColor Cyan

# Verificar App
cd $AppPath
$statusApp = git status --porcelain
if ($statusApp) {
    Write-Host "ERROR: EasyLab-V2 tiene cambios sin commit" -ForegroundColor Red
    cd $RootPath
    exit 1
}

# Verificar API
cd $ApiPath
$statusApi = git status --porcelain
if ($statusApi) {
    Write-Host "ERROR: api-easylab-v2 tiene cambios sin commit" -ForegroundColor Red
    cd $RootPath
    exit 1
}

Write-Host "=== Actualizando sub-repos ===" -ForegroundColor Cyan
cd $AppPath
Write-Host "[App] Cambiando a main y actualizando..." -ForegroundColor Yellow
git checkout main
git pull origin main

cd $ApiPath
Write-Host "[API] Cambiando a main y actualizando..." -ForegroundColor Yellow
git checkout main
git pull origin main

Write-Host "=== Actualizando repo general ===" -ForegroundColor Cyan
cd $RootPath
Write-Host "[General] Cambiando a main y actualizando..." -ForegroundColor Yellow
git checkout main
git pull origin main

Write-Host "=== Agregando cambios ===" -ForegroundColor Cyan
git add EasyLab-V2/
git add api-easylab-v2/
git status

$respuesta = Read-Host "¿Confirmas el commit? (s/n)"
if ($respuesta -eq 's') {
    cd $AppPath
    $hashApp = git rev-parse --short HEAD
    cd $ApiPath
    $hashApi = git rev-parse --short HEAD
    cd $RootPath
    git commit -m "sync: App en $hashApp, API en $hashApi"
    git push origin main
    Write-Host "¡Sincronización completada con éxito!" -ForegroundColor Green
} else {
    cd $RootPath
    Write-Host "Cancelado por el usuario." -ForegroundColor Yellow
}
