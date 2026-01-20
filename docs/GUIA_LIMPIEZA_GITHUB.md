# 🧹 Script de Limpieza de Código para GitHub

## 📋 Checklist de Limpieza

### ✅ Archivos a Excluir del Repositorio
- [ ] `node_modules/` (ya en .gitignore)
- [ ] `.angular/` (ya en .gitignore)
- [ ] `package-lock.json` (ya en .gitignore)
- [ ] `dist/` (compilados)
- [ ] `.vscode/` (configuración local)
- [ ] Archivos de documentación de desarrollo (*_IMPLEMENTADO.md, *_CORREGIDO.md)

### ✅ Limpieza de Código TypeScript

#### Console.log a Eliminar:
```typescript
// ❌ Eliminar logs de desarrollo
console.log('🔄 Cargando productos...');
console.log('📦 Respuesta del servidor:', response);
console.log('✅ Productos cargados:', this.productos.length);
console.log('📋 Lista de productos:', this.productos);
console.log('✅ Producto actualizado');
console.log('📝 Creando producto:', this.productoForm);
console.log('✅ Respuesta de creación:', response);
console.log('🆕 Nuevo producto a agregar:', nuevoProducto);
console.log('📦 Total productos ahora:', this.productos.length);
console.log('✅ Producto eliminado');
console.log('📦 Stock mínimo cargado:', this.stockMinimo);
console.log('💾 Stock mínimo guardado:', this.stockMinimo);
console.log('📄 Pedido confidencial generado con éxito');
console.log('📄 Reporte El Rey 👑 generado...');
```

#### Console.error a Mantener (útiles para debugging en producción):
```typescript
// ✅ Mantener logs de errores importantes
console.error('Error al cargar productos:', error);
console.error('Error al actualizar:', error);
console.error('Error al crear:', error);
console.error('Error al eliminar:', error);
```

### 🗂️ Archivos por Limpiar

#### Componentes Principales:
1. ✅ `admin-productos.component.ts` - 19 console.log
2. ✅ `admin-dashboard.component.ts` - 16 console.log
3. ✅ `stock.component.ts` - 4 console.log
4. ✅ `ventas.component.ts` - solo console.error (mantener)
5. ✅ `productos.component.ts` - solo console.error (mantener)
6. ✅ `deudores.component.ts` - solo console.error (mantener)

#### Servicios:
1. ✅ `auth.service.ts` - 2 console

---

## 🚀 Proceso de Limpieza Manual

### Paso 1: Limpiar admin-productos.component.ts
```typescript
// Eliminar líneas:
- console.log('🔄 Cargando productos...');              // Línea 1018
- console.log('📦 Respuesta del servidor:', response);  // Línea 1021
- console.log('✅ Productos cargados:', ...);           // Línea 1032
- console.log('📋 Lista de productos:', ...);           // Línea 1033
- console.log('✅ Producto actualizado');               // Línea 1134
- console.log('📝 Creando producto:', ...);             // Línea 1153
- console.log('✅ Respuesta de creación:', response);   // Línea 1157
- console.log('🆕 Nuevo producto a agregar:', ...);     // Línea 1173
- console.log('📦 Total productos ahora:', ...);        // Línea 1179
- console.log('✅ Producto eliminado');                 // Línea 1243

// Mantener:
✅ console.error('❌ Error al cargar productos:', err);
✅ console.error('❌ Error al actualizar:', err);
✅ console.error('❌ Error al crear:', err);
✅ console.error('❌ Error al eliminar:', err);
✅ console.error('Error al generar PDF:', error);
```

### Paso 2: Limpiar admin-dashboard.component.ts
```typescript
// Eliminar líneas:
- console.log('✅ Ganancias recibidas:', data);         // Línea 751
- console.log('✅ Ganancias de rango recibidas:', ...); // Línea 766
- console.log('✅ Ganancias de la semana:', data);      // Línea 819
- console.log('✅ Ganancias del mes:', data);           // Línea 843
- console.log('📄 Pedido confidencial generado...');    // Línea 1150
- console.log('📄 Reporte El Rey 👑 generado...');      // Línea 1364

// Mantener:
✅ console.error('❌ Error al cargar ganancias:', err);
✅ console.error('Error al cargar productos:', err);
✅ console.error('No se pudo abrir la ventana de impresión');
```

### Paso 3: Limpiar stock.component.ts
```typescript
// Eliminar líneas:
- console.log('📦 Stock mínimo cargado:', ...);         // Línea 52
- console.log('💾 Stock mínimo guardado:', ...);        // Línea 59

// Mantener:
✅ console.error('Error al cargar productos:', error);
✅ console.error('Error al generar PDF:', error);
```

### Paso 4: Limpiar auth.service.ts
```typescript
// Eliminar/Comentar:
- console.error('La contraseña debe tener al menos 8 caracteres');
- console.warn('Contraseña cambiada exitosamente (implementar backend)');
```

---

## 📝 Archivos de Documentación a Mover/Eliminar

### Archivos de Desarrollo (mover a carpeta docs/ o eliminar):
```
❌ ADMIN_QUICKSTART.md
❌ ADMIN_SYSTEM.md
❌ CAMBIOS_REALIZADOS.md
❌ MEJORAS_SEGURIDAD.md
❌ PDF_PRODUCTOS_IMPLEMENTADO.md
❌ PDF_CONFIDENCIAL_CORREGIDO.md
❌ STOCK_MINIMO_PERSISTENTE.md
❌ BUSCADORES_STOCK_DEUDORES.md
❌ BUSCADOR_Y_TOTALES_ADMIN.md
❌ SEGURIDAD.md (mover a docs/SEGURIDAD.md)
```

### Archivos a Mantener en Raíz:
```
✅ README.md (limpiar y mejorar)
✅ CHANGELOG.md (mantener)
✅ DEPLOYMENT.md (mantener)
✅ .gitignore
✅ package.json
✅ angular.json
✅ tsconfig.json
```

---

## 🔧 Script PowerShell de Limpieza

Crea este archivo: `cleanup.ps1`

```powershell
# Script de limpieza de código

Write-Host "🧹 Iniciando limpieza de código..." -ForegroundColor Cyan

# 1. Crear carpeta de documentación
Write-Host "📁 Creando carpeta docs..." -ForegroundColor Yellow
if (!(Test-Path "docs")) {
    New-Item -ItemType Directory -Path "docs"
}

# 2. Mover archivos de documentación de desarrollo
Write-Host "📦 Moviendo archivos de documentación..." -ForegroundColor Yellow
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
    "SEGURIDAD.md"
)

foreach ($file in $docsFiles) {
    if (Test-Path $file) {
        Move-Item $file "docs/$file" -Force
        Write-Host "  ✅ Movido: $file" -ForegroundColor Green
    }
}

# 3. Limpiar node_modules (opcional)
Write-Host "🗑️  Limpiando node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    # Remove-Item -Recurse -Force "node_modules"
    Write-Host "  ℹ️  node_modules existe (puedes eliminarlo con npm ci después)" -ForegroundColor Gray
}

# 4. Limpiar .angular
Write-Host "🗑️  Limpiando .angular..." -ForegroundColor Yellow
if (Test-Path ".angular") {
    Remove-Item -Recurse -Force ".angular"
    Write-Host "  ✅ Eliminado: .angular" -ForegroundColor Green
}

Write-Host "`n✅ Limpieza completada!" -ForegroundColor Green
Write-Host "📋 Siguiente paso: Revisa y elimina console.log manualmente" -ForegroundColor Cyan
```

---

## 📊 Estadísticas de Limpieza

### Console.log a Eliminar:
- **admin-productos.component.ts**: 10 logs
- **admin-dashboard.component.ts**: 6 logs
- **stock.component.ts**: 2 logs
- **auth.service.ts**: 2 logs
- **Total**: ~20 console.log

### Console.error a Mantener:
- **Componentes**: ~15 console.error
- **Servicios**: ~2 console.error
- **Total**: ~17 console.error (útiles)

---

## ✅ Verificación Final

Antes de subir a GitHub:

```bash
# 1. Verifica que no haya errores
npm run build

# 2. Verifica linting (si está configurado)
npm run lint

# 3. Verifica tests (si existen)
npm test

# 4. Revisa archivos a subir
git status

# 5. Revisa .gitignore
cat .gitignore
```

---

## 📤 Comandos Git para Subir

```bash
# 1. Inicializar repositorio (si no existe)
git init

# 2. Agregar todos los archivos
git add .

# 3. Commit inicial
git commit -m "🎉 Initial commit: El Rey - Sistema de Gestión de Ecotienda"

# 4. Crear README.md profesional
# (Ver sección README.md limpio abajo)

# 5. Conectar con GitHub
git remote add origin https://github.com/TU_USUARIO/el-rey-ecotienda.git

# 6. Subir a GitHub
git push -u origin main
```

---

## 📄 README.md Limpio para GitHub

Ver archivo `README_GITHUB.md` para el contenido sugerido.

---

**👑 El Rey - Sistema de Gestión**  
*Guía de limpieza: 20 de enero de 2026*  
*Preparación para GitHub*
