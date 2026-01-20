# 🧹 Script de Limpieza Automática para GitHub
# El Rey - Sistema de Gestión

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🧹 LIMPIEZA DE CÓDIGO PARA GITHUB" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 1. Crear carpeta de documentación
Write-Host "📁 Paso 1: Organizando documentación..." -ForegroundColor Yellow
if (!(Test-Path "docs")) {
    New-Item -ItemType Directory -Path "docs" | Out-Null
    Write-Host "  ✅ Carpeta docs/ creada" -ForegroundColor Green
} else {
    Write-Host "  ℹ️  Carpeta docs/ ya existe" -ForegroundColor Gray
}

# 2. Mover archivos de documentación de desarrollo
Write-Host "`n📦 Paso 2: Moviendo archivos de documentación..." -ForegroundColor Yellow

$docsFiles = @(
    "ADMIN_QUICKSTART.md",
    "ADMIN_SYSTEM.md",
    "CAMBIOS_REALIZADOS.md",
    "MEJORAS_SEGURIDAD.md",
    "PDF_PRODUCTOS_IMPLEMENTADO.md",
    "PDF_CONFIDENCIAL_CORREGIDO.md",
    "STOCK_MINIMO_PERSISTENTE.md",
    "BUSCADORES_STOCK_DEUDORES.md",
    "BUSCADOR_Y_TOTALES_ADMIN.md",
    "SEGURIDAD.md",
    "GUIA_LIMPIEZA_GITHUB.md"
)

$movedCount = 0
foreach ($file in $docsFiles) {
    if (Test-Path $file) {
        Move-Item $file "docs/$file" -Force
        Write-Host "  ✅ Movido: $file" -ForegroundColor Green
        $movedCount++
    }
}
Write-Host "  📊 Total movidos: $movedCount archivos" -ForegroundColor Cyan

# 3. Reemplazar README.md
Write-Host "`n📝 Paso 3: Actualizando README.md..." -ForegroundColor Yellow
if (Test-Path "README.md") {
    Move-Item "README.md" "docs/README_OLD.md" -Force
    Write-Host "  ℹ️  README.md anterior guardado en docs/README_OLD.md" -ForegroundColor Gray
}
if (Test-Path "README_GITHUB.md") {
    Copy-Item "README_GITHUB.md" "README.md" -Force
    Write-Host "  ✅ README.md actualizado para GitHub" -ForegroundColor Green
}

# 4. Limpiar archivos temporales
Write-Host "`n🗑️  Paso 4: Limpiando archivos temporales..." -ForegroundColor Yellow

# Limpiar .angular
if (Test-Path ".angular") {
    Remove-Item -Recurse -Force ".angular"
    Write-Host "  ✅ Eliminado: .angular/" -ForegroundColor Green
}

# Limpiar dist (si existe)
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist"
    Write-Host "  ✅ Eliminado: dist/" -ForegroundColor Green
}

# 5. Verificar .gitignore
Write-Host "`n🔍 Paso 5: Verificando .gitignore..." -ForegroundColor Yellow
if (Test-Path ".gitignore") {
    $gitignoreContent = Get-Content ".gitignore" -Raw
    
    $requiredEntries = @(
        "node_modules/",
        ".angular/",
        "dist/",
        "package-lock.json",
        ".vscode/",
        "*.db",
        ".DS_Store",
        "Thumbs.db"
    )
    
    $missingEntries = @()
    foreach ($entry in $requiredEntries) {
        if ($gitignoreContent -notmatch [regex]::Escape($entry)) {
            $missingEntries += $entry
        }
    }
    
    if ($missingEntries.Count -eq 0) {
        Write-Host "  ✅ .gitignore está completo" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Faltan entradas en .gitignore:" -ForegroundColor Yellow
        foreach ($entry in $missingEntries) {
            Write-Host "     - $entry" -ForegroundColor Gray
        }
    }
} else {
    Write-Host "  ❌ .gitignore no encontrado" -ForegroundColor Red
}

# 6. Verificar archivos importantes
Write-Host "`n📋 Paso 6: Verificando archivos del proyecto..." -ForegroundColor Yellow

$importantFiles = @{
    "package.json" = "Configuración npm"
    "angular.json" = "Configuración Angular"
    "tsconfig.json" = "Configuración TypeScript"
    ".gitignore" = "Git ignore"
    "README.md" = "Documentación principal"
}

foreach ($file in $importantFiles.Keys) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file - OK" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $file - FALTA" -ForegroundColor Red
    }
}

# 7. Estadísticas finales
Write-Host "`n📊 Paso 7: Generando estadísticas..." -ForegroundColor Yellow

# Contar archivos TypeScript
$tsFiles = (Get-ChildItem -Path "src" -Filter "*.ts" -Recurse).Count
Write-Host "  📄 Archivos TypeScript: $tsFiles" -ForegroundColor Cyan

# Contar componentes
$components = (Get-ChildItem -Path "src\app\components" -Filter "*.component.ts" -Recurse -ErrorAction SilentlyContinue).Count
Write-Host "  🧩 Componentes: $components" -ForegroundColor Cyan

# Contar servicios
$services = (Get-ChildItem -Path "src\app\services" -Filter "*.service.ts" -Recurse -ErrorAction SilentlyContinue).Count
Write-Host "  🔧 Servicios: $services" -ForegroundColor Cyan

# Tamaño del proyecto (sin node_modules)
$projectSize = (Get-ChildItem -Path "src" -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "  💾 Tamaño del código: $([math]::Round($projectSize, 2)) MB" -ForegroundColor Cyan

# 8. Resumen final
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✅ LIMPIEZA COMPLETADA" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📝 Próximos pasos:" -ForegroundColor Yellow
Write-Host "  1. Revisa los cambios con: git status" -ForegroundColor White
Write-Host "  2. Compila el proyecto: npm run build" -ForegroundColor White
Write-Host "  3. Verifica que todo funciona: npm start" -ForegroundColor White
Write-Host "  4. Inicializa Git: git init" -ForegroundColor White
Write-Host "  5. Agrega archivos: git add ." -ForegroundColor White
Write-Host "  6. Primer commit: git commit -m `"Initial commit`"" -ForegroundColor White
Write-Host "  7. Sube a GitHub: git push -u origin main`n" -ForegroundColor White

Write-Host "🎉 ¡Listo para subir a GitHub!" -ForegroundColor Green
Write-Host ""
