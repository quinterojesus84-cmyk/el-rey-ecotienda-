# 🔒 Sistema de Administración con Contraseña

## 📋 Descripción

Se ha implementado un sistema de autenticación para proteger la información confidencial de ventas y ganancias. Solo los administradores autorizados pueden acceder a esta información.

---

## 🔑 Credenciales de Acceso

**Contraseña predeterminada:** `admin123`

> ⚠️ **IMPORTANTE**: Cambiar esta contraseña en producción

---

## 📱 Cómo Usar el Sistema

### 1. **Acceder como Administrador**

1. En la barra de navegación superior (navbar), haz clic en el botón **"Admin"** (ícono de escudo 🔒)
2. Se abrirá un modal de login
3. Ingresa la contraseña: `admin123`
4. Haz clic en **"Ingresar"**

Si la contraseña es correcta:
- El modal se cerrará automáticamente
- El botón "Admin" cambiará a **"Panel Admin"** (ícono de escudo ✅)
- Serás redirigido al panel de administración

### 2. **Panel de Administración**

El panel muestra información confidencial organizada en secciones:

#### **📊 Resumen del Día**
- **Total Ventas Hoy**: Cantidad de ventas registradas hoy
- **Ingresos del Día**: Total de dinero ingresado por ventas

#### **💰 Ganancias del Día**
- **Productos Vendidos**: Cantidad total de productos vendidos
- **Costos Totales**: Suma de precios de proveedor (precio de compra)
- **Ganancia Neta**: Diferencia entre ingresos y costos
- **Porcentaje de Margen**: Porcentaje de ganancia

#### **📋 Desglose por Producto**
Tabla detallada con:
- Nombre del producto
- Cantidad vendida
- Precio proveedor (precio de compra)
- Precio público (precio de venta)
- Ingresos generados
- Costos generados
- Ganancia por producto
- Margen de ganancia (%)

### 3. **Cerrar Sesión**

Para cerrar sesión de administrador:
1. En el Panel de Administración, haz clic en **"Cerrar Sesión"** (botón rojo en la esquina superior derecha)
2. Serás desconectado y redirigido a la página principal
3. La información confidencial ya no será accesible hasta que vuelvas a iniciar sesión

---

## 🔐 Seguridad

### **Persistencia de Sesión**
- La sesión de administrador se guarda en `localStorage`
- Duración de sesión: **24 horas**
- Después de 24 horas, deberás iniciar sesión nuevamente

### **Protección de Rutas**
- La ruta `/admin` está protegida con un Guard
- Si intentas acceder directamente sin estar autenticado, serás redirigido a la página principal

### **Privacidad para Clientes**
- Los clientes **NO pueden ver**:
  - Totales de ventas del día
  - Ganancias y márgenes de ganancia
  - Precios de proveedor
  - Información financiera confidencial

---

## 🛠️ Cambiar la Contraseña

### **Método 1: Desde el Código (Recomendado para Producción)**

1. Abre el archivo: `src/app/services/auth.service.ts`
2. Busca la línea:
   ```typescript
   private readonly ADMIN_PASSWORD = 'admin123';
   ```
3. Cambia `'admin123'` por tu nueva contraseña:
   ```typescript
   private readonly ADMIN_PASSWORD = 'tu-nueva-contraseña-segura';
   ```
4. Guarda el archivo
5. Reinicia la aplicación Angular

### **Método 2: Usando Variables de Entorno (Más Seguro)**

1. Crea un archivo `src/environments/environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     adminPassword: 'tu-contraseña-segura'
   };
   ```

2. Modifica `auth.service.ts`:
   ```typescript
   import { environment } from '../../environments/environment';
   
   // Cambiar:
   private readonly ADMIN_PASSWORD = 'admin123';
   
   // Por:
   private readonly ADMIN_PASSWORD = environment.adminPassword;
   ```

### **Método 3: Backend Validation (Más Seguro - Futuro)**

Para máxima seguridad, se recomienda:
1. Crear un endpoint en el backend: `POST /api/v1/auth/login`
2. Validar la contraseña en el servidor
3. Devolver un token JWT
4. Almacenar el token en localStorage
5. Enviar el token en cada petición al backend

---

## 📊 Endpoints del API Utilizados

El panel de administración consume estos endpoints:

1. **Ventas del Día**:
   ```
   GET http://localhost:8090/api/v1/ventas/del-dia
   ```

2. **Ganancias del Día**:
   ```
   GET http://localhost:8090/api/v1/ganancias/hoy
   ```

### **Respuesta de Ganancias** (ejemplo):
```json
{
  "ventasTotales": 3,
  "cantidadProductosVendidos": 15,
  "totalIngresos": 375.00,
  "totalCostos": 225.00,
  "gananciaTotal": 150.00,
  "porcentajeGanancia": 66.67,
  "fechaInicio": "2024-01-13",
  "fechaFin": "2024-01-13",
  "productos": [
    {
      "productoId": 1,
      "productoNombre": "Coca Cola 600ml",
      "cantidadVendida": 10,
      "precioProveedor": 15.00,
      "precioPublico": 25.00,
      "ingresosGenerados": 250.00,
      "costosGenerados": 150.00,
      "gananciaGenerada": 100.00,
      "porcentajeGanancia": 66.67
    }
  ]
}
```

---

## 🎨 Características Visuales

- **Modal de Login**: Diseño moderno con animaciones suaves
- **Dashboard**: Cards con gradientes coloridos para cada métrica
- **Tabla Responsive**: Desglose detallado de ganancias por producto
- **Tema Dorado**: Coherente con el branding de "El Rey" 👑
- **Iconos Intuitivos**: Uso de Bootstrap Icons para mejor UX

---

## 🚀 Próximos Pasos Recomendados

1. **Insertar Datos de Prueba**:
   - Agregar 10 productos con precios de proveedor y público
   - Registrar ventas de prueba
   - Verificar cálculos de ganancias

2. **Cambiar Contraseña**:
   - Reemplazar `admin123` por una contraseña segura

3. **Testing**:
   - Probar acceso con contraseña correcta
   - Probar acceso con contraseña incorrecta
   - Verificar que la sesión persiste al recargar la página
   - Verificar que la sesión expira después de 24 horas

4. **Backend Security (Futuro)**:
   - Implementar autenticación JWT en el backend
   - Encriptar contraseñas con bcrypt
   - Agregar roles de usuario (admin, empleado, etc.)

---

## 📝 Archivos Creados

```
src/app/
├── components/
│   └── admin/
│       ├── admin-login-modal.component.ts    # Modal de login
│       └── admin-dashboard.component.ts       # Panel de administración
├── services/
│   └── auth.service.ts                        # Servicio de autenticación
└── guards/
    └── admin.guard.ts                         # Protección de rutas
```

---

## ❓ Preguntas Frecuentes

**P: ¿Los clientes pueden ver las ganancias?**  
R: No, solo administradores autenticados pueden acceder al panel.

**P: ¿Qué pasa si olvido la contraseña?**  
R: Debes cambiarla en el código fuente en `auth.service.ts`.

**P: ¿La sesión persiste al cerrar el navegador?**  
R: Sí, mientras no hayan pasado 24 horas desde el login.

**P: ¿Puedo tener múltiples contraseñas?**  
R: Actualmente no, pero se puede implementar un sistema de usuarios múltiples en el backend.

**P: ¿Es seguro almacenar la contraseña en el código?**  
R: Para desarrollo está bien, pero en producción debes usar variables de entorno o validación en el backend.

---

## 📞 Soporte

Si encuentras algún problema:
1. Verifica que el backend esté corriendo en `http://localhost:8090`
2. Revisa la consola del navegador para errores
3. Asegúrate de tener los datos necesarios insertados en la base de datos
4. Verifica que los endpoints `/ganancias/hoy` y `/ventas/del-dia` funcionen correctamente

---

**Última actualización**: 13 de Enero, 2024  
**Versión**: 1.0.0
