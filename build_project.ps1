# ProductiVoz - Local Compiler for Vercel Drop
# Autor: Antigravity

Clear-Host
Write-Host "==================================================" -ForegroundColor DarkYellow
Write-Host "   [COMPILADOR LOCAL DE PRODUCTIVOZ (VERCEL)]     " -ForegroundColor Orange
Write-Host "==================================================" -ForegroundColor DarkYellow
Write-Host ""

# 1. Verificar Node.js
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js no esta instalado o no se encuentra en el PATH." -ForegroundColor Red
    Write-Host "Por favor descarga e instala Node.js LTS de: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
    [void]$Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    Exit
}

Write-Host "[OK] Node.js detectado correctamente (" -NoNewline -ForegroundColor Green
node -v | Write-Host -NoNewline -ForegroundColor Green
Write-Host ")" -ForegroundColor Green

# 2. Instalar dependencias
Write-Host ""
Write-Host "[INFO] Instalando dependencias necesarias (esto puede tomar unos segundos)..." -ForegroundColor Blue
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Error al instalar las dependencias." -ForegroundColor Red
    Exit
}
Write-Host "[OK] Dependencias instaladas correctamente." -ForegroundColor Green

# 3. Compilar el proyecto
Write-Host ""
Write-Host "[INFO] Compilando frontend estatico de Vite..." -ForegroundColor Blue
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Error durante el proceso de compilacion." -ForegroundColor Red
    Exit
}

# 4. Verificar resultado
Write-Host ""
if (Test-Path dist) {
    Write-Host "==================================================" -ForegroundColor DarkYellow
    Write-Host "   [COMPILACION COMPLETADA CON EXITO]" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor DarkYellow
    Write-Host ""
    Write-Host "[DIRECTORIO] Se ha generado la carpeta 'dist' en tu proyecto." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "[GUIA] Sigue estos pasos para subirla a Vercel:" -ForegroundColor White
    Write-Host "1. Abre tu navegador en la herramienta de Vercel Drop:" -ForegroundColor Gray
    Write-Host "   https://vercel.com/deploy" -ForegroundColor Blue
    Write-Host "2. Arrastra y suelta la carpeta 'dist' completa en el area designada." -ForegroundColor White
    Write-Host "3. Listo! Tu app estara 100% online gratis al instante." -ForegroundColor Green
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor DarkYellow
} else {
    Write-Host "[ERROR] La carpeta 'dist' no pudo ser generada." -ForegroundColor Red
}

Write-Host ""
Write-Host "Presiona cualquier tecla para cerrar..." -ForegroundColor Gray
[void]$Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
