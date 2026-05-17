# ProductiVoz - Automatic GitHub Push Script
# Autor: Antigravity

$REPO_URL = "https://github.com/ArvillaCode/productivoz.git"

Clear-Host
Write-Host "==================================================" -ForegroundColor DarkYellow
Write-Host "     [CONFIGURACION AUTOMATICA DE GITHUB]         " -ForegroundColor Orange
Write-Host "==================================================" -ForegroundColor DarkYellow
Write-Host ""
Write-Host "[REPOSITORIO] $REPO_URL" -ForegroundColor Cyan
Write-Host ""

# 1. Verificar Git
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Git no esta instalado o no se encuentra en el PATH." -ForegroundColor Red
    Write-Host "Por favor descarga e instala Git de: https://git-scm.com/" -ForegroundColor Yellow
    Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
    [void]$Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    Exit
}

Write-Host "[OK] Git detectado correctamente." -ForegroundColor Green

# 2. Inicializar repositorio si no existe
if (!(Test-Path .git)) {
    Write-Host "[INFO] Inicializando un nuevo repositorio Git local..." -ForegroundColor Blue
    git init
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Error al inicializar Git." -ForegroundColor Red
        Exit
    }
    Write-Host "[OK] Repositorio local inicializado." -ForegroundColor Green
} else {
    Write-Host "[INFO] El repositorio Git ya estaba inicializado localmente." -ForegroundColor Cyan
}

# 3. Preparar archivos para commit
Write-Host ""
Write-Host "[INFO] Preparando y agregando archivos del proyecto..." -ForegroundColor Blue
git add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Error al agregar los archivos." -ForegroundColor Red
    Exit
}
Write-Host "[OK] Archivos agregados correctamente." -ForegroundColor Green

# 4. Crear commit inicial
Write-Host ""
Write-Host "[INFO] Creando commit inicial..." -ForegroundColor Blue
git commit -m "Initial commit: Renamed project to ProductiVoz"
if ($LASTEXITCODE -ne 0) {
    Write-Host "[WARNING] Es posible que no haya cambios nuevos para registrar o que falte configurar tu identidad en Git." -ForegroundColor Yellow
    Write-Host "Si es necesario, puedes configurar tu identidad ejecutando:" -ForegroundColor Yellow
    Write-Host "  git config --global user.email 'tu@correo.com'" -ForegroundColor Yellow
    Write-Host "  git config --global user.name 'Tu Nombre'" -ForegroundColor Yellow
} else {
    Write-Host "[OK] Commit registrado con éxito." -ForegroundColor Green
}

# Configurar rama principal como 'main'
git branch -M main

# 5. Configurar Remoto y Subir
Write-Host ""
Write-Host "[INFO] Asociando repositorio remoto de GitHub..." -ForegroundColor Blue
# Limpiar origen anterior si existe para evitar conflictos
git remote remove origin 2>$null
git remote add origin $REPO_URL
Write-Host "[OK] Repositorio remoto asociado." -ForegroundColor Green

Write-Host ""
Write-Host "[🚀] SUBIENDO EL PROYECTO A GITHUB (rama main)..." -ForegroundColor Magenta
Write-Host "Es posible que Git te solicite iniciar sesion en una ventana emergente para autenticarte." -ForegroundColor Yellow
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor DarkYellow
    Write-Host "   [¡CODIGO SUBIDO A GITHUB CON EXITO!]   " -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor DarkYellow
    Write-Host ""
    Write-Host "Felicidades! Tu codigo esta seguro y online en:" -ForegroundColor White
    Write-Host "👉 $REPO_URL" -ForegroundColor Blue
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor DarkYellow
} else {
    Write-Host ""
    Write-Host "[ERROR] No se pudo subir el codigo a GitHub." -ForegroundColor Red
    Write-Host "Por favor, verifica que tengas conexion a internet y permisos de escritura en el repositorio." -ForegroundColor Yellow
    Write-Host "Si es la primera vez que usas Git, asegúrate de autenticarte en la ventana que aparece en pantalla." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Presiona cualquier tecla para cerrar..." -ForegroundColor Gray
[void]$Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
