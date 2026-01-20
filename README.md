# 👑 El Rey - Sistema de Gestión de Ecotienda

<div align="center">

![Angular](https://img.shields.io/badge/Angular-18+-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0-6DB33F?style=for-the-badge&logo=spring&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3.45-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

Sistema completo de gestión para ecotiendas con control de inventario, ventas, deudores y reportes confidenciales.

[Características](#-características) •
[Instalación](#-instalación) •
[Uso](#-uso) •
[Tecnologías](#-tecnologías) •
[Contribuir](#-contribuir)

</div>

---

## 📋 Tabla de Contenidos

- [Sobre el Proyecto](#-sobre-el-proyecto)
- [Características](#-características)
- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [API Endpoints](#-api-endpoints)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Seguridad](#-seguridad)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)
- [Contacto](#-contacto)

---

## 🎯 Sobre el Proyecto

**El Rey** es un sistema integral de gestión diseñado específicamente para ecotiendas y pequeños negocios. Ofrece un control completo del inventario, registro de ventas, gestión de deudores y generación de reportes confidenciales con información financiera detallada.

### Problema que Resuelve

Las pequeñas tiendas enfrentan desafíos diarios:
- ❌ Control manual de inventario propenso a errores
- ❌ Falta de visibilidad sobre ganancias y márgenes
- ❌ Gestión desorganizada de créditos y deudores
- ❌ Dificultad para generar reportes de negocio

### Nuestra Solución

✅ **Sistema integrado** que centraliza toda la gestión  
✅ **Interfaz intuitiva** diseñada para usuarios no técnicos  
✅ **Reportes automáticos** con información financiera clave  
✅ **Panel administrativo** con datos confidenciales protegidos  
✅ **Control de stock** con alertas de reposición  

---

## ✨ Características

### 📦 Gestión de Inventario
- ✅ Alta, baja y modificación de productos
- ✅ Control de stock en tiempo real
- ✅ Alertas automáticas de stock bajo
- ✅ Búsqueda y filtrado avanzado
- ✅ Categorización de productos

### 💰 Control de Ventas
- ✅ Registro rápido de ventas
- ✅ Descuento automático de stock
- ✅ Histórico completo de transacciones
- ✅ Resumen de ventas diarias/semanales/mensuales

### 👥 Gestión de Deudores
- ✅ Registro de clientes con crédito
- ✅ Control de pagos parciales
- ✅ Saldo pendiente por cliente
- ✅ Notas y observaciones

### 📊 Reportes y Análisis
- ✅ Dashboard administrativo con métricas clave
- ✅ Reportes de ganancias por periodo
- ✅ Análisis de márgenes de ganancia
- ✅ Exportación a PDF de reportes confidenciales

### 🔐 Seguridad
- ✅ Panel administrativo protegido por contraseña
- ✅ Información confidencial (precios de proveedor, márgenes) solo para admin
- ✅ Reportes PDF con marcas de agua de confidencialidad
- ✅ Separación de vistas públicas y administrativas

### 🎨 Experiencia de Usuario
- ✅ Interfaz moderna y responsive
- ✅ Notificaciones en tiempo real
- ✅ Búsqueda instantánea
- ✅ Diseño intuitivo con Bootstrap Icons

---

## 📸 Capturas de Pantalla

### Dashboard Administrativo
_Vista general con métricas clave del negocio_

### Gestión de Productos
_Control completo del inventario con precios de proveedor y márgenes_

### Control de Stock
_Alertas de reposición y generación de pedidos_

### Ventas y Reportes
_Registro de ventas y análisis de ganancias_

---

## 🛠️ Tecnologías

### Frontend
- **Angular 18+** - Framework principal
- **TypeScript 5.5+** - Lenguaje de programación
- **Bootstrap 5** - Framework CSS
- **Bootstrap Icons** - Iconografía
- **RxJS** - Programación reactiva
- **SCSS** - Preprocesador CSS

### Backend
- **Spring Boot 4.0** - Framework Java
- **Java 21** - Lenguaje backend
- **Spring Data JPA** - ORM
- **SQLite 3.45** - Base de datos
- **REST API** - Arquitectura de servicios

### Herramientas de Desarrollo
- **VS Code** - Editor de código
- **Maven** - Gestión de dependencias (backend)
- **npm** - Gestión de paquetes (frontend)
- **Git** - Control de versiones

---

## 📥 Instalación

### Requisitos Previos

```bash
# Node.js 18+ y npm
node --version  # v18.0.0+
npm --version   # 9.0.0+

# Java 21
java --version  # openjdk 21+

# Angular CLI
npm install -g @angular/cli
```

### Instalación del Frontend

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/el-rey-ecotienda.git
cd el-rey-ecotienda

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm start

# 4. Abrir en el navegador
http://localhost:4200
```

### Instalación del Backend

```bash
# 1. Navegar a la carpeta del backend
cd Ecotienda

# 2. Compilar con Maven
mvn clean install

# 3. Ejecutar la aplicación
java -jar target/Ecotienda-0.0.1-SNAPSHOT.jar

# O usar Maven directamente
mvn spring-boot:run

# Backend disponible en:
http://localhost:8090
```

---

## ⚙️ Configuración

### Frontend (environment.ts)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8090/api/v1'
};
```

### Backend (application.properties)

```properties
# Puerto del servidor
server.port=8090

# Configuración de base de datos SQLite
spring.datasource.url=jdbc:sqlite:ecotienda.db
spring.datasource.driver-class-name=org.sqlite.JDBC

# JPA/Hibernate
spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Limpieza automática (deshabilitada por defecto)
app.cleanup.enabled=false
app.cleanup.reset-ids=true
```

### Contraseña de Administrador

Por defecto:
```
Usuario: admin
Contraseña: kopaCH8809
Hash SHA-256: 20faf4cf573867b021fca5b47cbd992cd53679f2201f7f792dea8cbcf80be544
```

**⚠️ IMPORTANTE:** La contraseña está cifrada con SHA-256. Para cambiar en producción:

#### Opción 1: Usando Herramienta Online
1. Visita: https://emn178.github.io/online-tools/sha256.html
2. Ingresa tu nueva contraseña
3. Copia el hash generado
4. Edita `src/app/services/auth.service.ts` línea 8
5. Reemplaza `ADMIN_PASSWORD_HASH` con tu nuevo hash

#### Opción 2: Usando Node.js
```bash
node -e "const crypto = require('crypto'); console.log(crypto.createHash('sha256').update('TU_CONTRASEÑA').digest('hex'));"
```

#### Opción 3: Usando PowerShell
```powershell
$password = "TU_CONTRASEÑA"
$hash = [System.Security.Cryptography.SHA256]::Create().ComputeHash([System.Text.Encoding]::UTF8.GetBytes($password))
-join ($hash | ForEach-Object { $_.ToString("x2") })
```

---

## 🚀 Uso

### Acceso Público

1. **Productos**: Ver catálogo de productos disponibles
2. **Stock**: Revisar disponibilidad (sin precios de proveedor)
3. **Ventas**: Registrar ventas rápidas
4. **Deudores**: Consultar clientes con crédito

### Acceso Administrativo

```
1. Click en "Admin" (esquina superior derecha)
2. Ingresar contraseña: kopaCH8809
3. Acceder a funciones administrativas
```

**Funciones Admin:**
- 📊 Dashboard con métricas completas
- 💰 Administrar Precios (precios de proveedor, márgenes)
- 📈 Reportes de Ganancias (diarias, semanales, mensuales)
- 📄 Generar PDFs confidenciales
- 🔧 Gestión completa de productos

### Flujo de Trabajo Típico

```
1. Admin → Registrar productos con precios de proveedor
2. Sistema calcula márgenes automáticamente
3. Ventas → Registrar ventas (descuenta stock)
4. Stock → Monitorear niveles y generar pedidos
5. Admin → Revisar ganancias y exportar reportes
```

---

## 📡 API Endpoints

### Productos

```http
GET    /api/v1/productos              # Listar todos
GET    /api/v1/productos/{id}         # Obtener por ID
POST   /api/v1/productos              # Crear nuevo
PUT    /api/v1/productos/{id}         # Actualizar
DELETE /api/v1/productos/{id}         # Eliminar
```

### Ventas

```http
GET    /api/v1/ventas                 # Listar todas
GET    /api/v1/ventas/{id}            # Obtener por ID
POST   /api/v1/ventas                 # Registrar venta
GET    /api/v1/ventas/ganancias       # Obtener ganancias
GET    /api/v1/ventas/ganancias/rango # Ganancias por rango
```

### Deudores

```http
GET    /api/v1/deudores               # Listar todos
GET    /api/v1/deudores/{id}          # Obtener por ID
POST   /api/v1/deudores               # Crear nuevo
PUT    /api/v1/deudores/{id}          # Actualizar
DELETE /api/v1/deudores/{id}          # Eliminar
GET    /api/v1/deudores/saldo         # Con saldo pendiente
```

---

## 📁 Estructura del Proyecto

```
el-rey-ecotienda/
│
├── EcotiendaAgular/              # Frontend Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/       # Componentes UI
│   │   │   │   ├── admin/        # Panel administrativo
│   │   │   │   ├── productos/    # Gestión de productos
│   │   │   │   ├── ventas/       # Registro de ventas
│   │   │   │   ├── stock/        # Control de inventario
│   │   │   │   ├── deudores/     # Gestión de deudores
│   │   │   │   └── reportes/     # Reportes y análisis
│   │   │   ├── services/         # Servicios HTTP
│   │   │   ├── models/           # Interfaces TypeScript
│   │   │   └── guards/           # Guards de autenticación
│   │   └── assets/               # Recursos estáticos
│   ├── package.json
│   └── angular.json
│
└── Ecotienda/                    # Backend Spring Boot
    ├── src/
    │   ├── main/
    │   │   ├── java/
    │   │   │   └── com/ecotienda/
    │   │   │       ├── controller/   # Controladores REST
    │   │   │       ├── service/      # Lógica de negocio
    │   │   │       ├── repository/   # Acceso a datos
    │   │   │       ├── model/        # Entidades JPA
    │   │   │       └── config/       # Configuraciones
    │   │   └── resources/
    │   │       └── application.properties
    │   └── test/                 # Tests unitarios
    ├── pom.xml
    └── ecotienda.db              # Base de datos SQLite
```

---

## 🔐 Seguridad

### Información Confidencial Protegida

El sistema diferencia claramente entre información pública y confidencial:

#### Vista Pública
- ✅ Nombres de productos
- ✅ Precios de venta al público
- ✅ Stock disponible
- ❌ **NO** muestra precios de proveedor
- ❌ **NO** muestra márgenes de ganancia

#### Vista Administrativa (Requiere Contraseña)
- ✅ Precios de proveedor
- ✅ Márgenes de ganancia por producto
- ✅ Ganancias totales
- ✅ Reportes financieros completos
- ✅ PDFs con marcas de agua "CONFIDENCIAL"

### Características de Seguridad Implementadas

✅ **Cifrado de Contraseña**
- Hash SHA-256 (no reversible)
- Comparación de tiempo constante (previene timing attacks)
- Sanitización de entrada (previene XSS)

✅ **Gestión de Sesión**
- Token seguro de sesión
- Expiración automática (24 horas)
- Almacenamiento en localStorage

✅ **Protección de Datos Confidenciales**
- Precios de proveedor solo en vista admin
- PDFs con marca de agua "CONFIDENCIAL"
- Guard de rutas protegidas

### Recomendaciones Adicionales para Producción

```typescript
// 1. ✅ Cambiar contraseña por defecto (ver sección anterior)

// 2. Habilitar HTTPS
// En producción, usar certificado SSL/TLS

// 3. Configurar CORS en Backend
@CrossOrigin(origins = "https://tu-dominio.com")

// 4. Variables de entorno
// Usar environment.prod.ts para producción

// 5. Base de datos segura
// Mover ecotienda.db fuera del directorio público
// Backups automáticos programados

// 6. Rate Limiting
// Implementar límite de intentos de login
// Bloquear IPs sospechosas
```

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para contribuir:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Lineamientos de Código

- Usar TypeScript para el frontend
- Seguir convenciones de Angular Style Guide
- Comentar código complejo
- Escribir tests para nuevas funcionalidades
- Mantener el README actualizado

---

## 📄 Licencia

Distribuido bajo la Licencia MIT. Ver `LICENSE` para más información.

---

## 📧 Contacto

**Proyecto El Rey**  
Email: tu-email@ejemplo.com  
GitHub: [@tu-usuario](https://github.com/tu-usuario)

**Link del Proyecto:** [https://github.com/tu-usuario/el-rey-ecotienda](https://github.com/tu-usuario/el-rey-ecotienda)

---

## 🙏 Agradecimientos

- [Angular](https://angular.dev/)
- [Spring Boot](https://spring.io/projects/spring-boot)
- [Bootstrap](https://getbootstrap.com/)
- [Bootstrap Icons](https://icons.getbootstrap.com/)
- [SQLite](https://www.sqlite.org/)

---

<div align="center">

**Hecho con ❤️ para pequeños negocios**

⭐ Si este proyecto te ayudó, considera darle una estrella en GitHub

</div>
