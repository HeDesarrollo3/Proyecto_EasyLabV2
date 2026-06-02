# INFORME TÉCNICO - EasyLab v2 (Panel Admin)

**Fecha:** 26/05/2026
**Stack:** React 19 + Vite (Frontend) · NestJS 11 + TypeORM (Backend) · SQL Server (Base de Datos)

---

## 1. ARQUITECTURA GENERAL

```
EasyLabAdmin/          → Panel administrativo (SPA, React + TypeScript)
api-easylab-v2/        → API REST (NestJS modular)
EasyLab-V2/            → App móvil (Expo/React Native)
Base de datos          → SQL Server en 192.168.11.10 (SolicitudesVirtuales)
```

---

## 2. MÓDULOS DEL BACKEND (NestJS)

| Módulo | Responsabilidad | Endpoints Clave |
|--------|----------------|-----------------|
| **Auth** | Autenticación JWT + registro pacientes + verificación email/2FA + recuperación contraseña | `/auth/login`, `/register`, `/verify-email`, `/forgot-password`, `/change-password` |
| **Patients** | Perfil de paciente + CRUD familiares | `/patients/profile-data`, `/update-profile`, `/family/*` |
| **Requirements** | CRUD requisitos de donación (auto-seed 5 iniciales) | `GET /requirements` (público), `POST/PATCH/DELETE /requirements/admin` (protegido) |
| **Banners** | CRUD banners + subida de imágenes con Sharp (1024×512) | `GET /banners`, `POST /banners` (multipart), `PATCH/DELETE /banners/:id` |
| **Mobiles** | CRUD unidades móviles (buses) + tracking GPS | `GET /mobiles`, `PATCH /mobiles/location/:id` |
| **Points** | CRUD puntos fijos de donación + mapa unificado | `GET /points/map`, `POST/PATCH/DELETE /points/:id` |
| **Notifications** | Notificaciones push masivas vía Socket.IO + historial | `POST /notifications/send`, `GET /notifications/history` |
| **Tharsis** | Integración con sistema externo de banco de sangre | Proxy: login, búsqueda poblador, donaciones |
| **Certificates** | Generación de certificados PDF (3 plantillas) | `POST /certificates/donation` |
| **Mail** | Servicio interno de correos (Nodemailer + Gmail SMTP) | — |

---

## 3. TABLAS DE BASE DE DATOS

| Tabla | Columnas Principales | Propósito |
|-------|---------------------|-----------|
| **donation_requirements** | `id` PK, `title`, `subtitle`, `icon`, `category`, `sort_order`, `is_active` | Requisitos de donación (categorías: General, Salud, Mitos, Cuidados) |
| **banners** | `id` PK, `title`, `imageUrl`, `linkUrl`, `isActive`, `sort_order` | Banners promocionales con imagen |
| **mobile_units** | `id` PK, `name`, `plate`, `gps_id`, `latitude`, `longitude`, `last_address`, `hours` | Unidades móviles (buses de sangre) con geolocalización |
| **donation_points** | `id` PK, `name`, `address`, `latitude`, `longitude`, `phone`, `hours`, `type` (FIXED/MOBILE) | Puntos fijos de donación |
| **notifications_log** | `id` PK, `title`, `body`, `sentAt`, `target` | Historial de notificaciones enviadas |
| **Patients** (externa) | Datos personales, estado, contraseña hasheada | Pacientes del sistema legado (`Domicilios.Patient`) |
| **GEOADDRESS** (externa) | Direcciones geográficas | Direcciones asociadas a pacientes |

---

## 4. STORED PROCEDURES (18 identificados)

| Procedimiento | Función |
|--------------|---------|
| `SP_MOBILE_UNITS_UPSERT` | Insert/Update de unidades móviles |
| `SP_POINTS_UPSERT` | Insert/Update de puntos de donación |
| `SP_AUTH_GET_PATIENT_BY_EMAIL` | Buscar paciente por email (login) |
| `SP_AUTH_UPDATE_PASSWORD` | Actualizar contraseña con bcrypt |
| `SP_AUTH_GET_PATIENT_ID_BY_IDENTIFICATION` | Validar identificación + email |
| `SP_AUTH_MANAGE_VERIFICATION_CODE` | Guardar/eliminar códigos de verificación |
| `SP_AUTH_SET_PATIENT_STATE` | Activar/desactivar paciente |
| `SP_AUTH_GET_ACTIVE_CODE` | Obtener código de verificación activo |
| `SP_AUTH_MANAGE_ATTEMPTS` | Control de intentos fallidos (máx 5) |
| `INSERT_PATIENT_NEW` | Registrar nuevo paciente |
| `INSERT_FAMILY_MEMBER` | Registrar familiar |
| `LIST_MINOR_FAMILY_MEMBERS` | Listar familiares |
| `GET_FAMILY_MEMBER_DETAILS` | Detalle de familiar |
| `UPDATE_FAMILY_MEMBER` | Actualizar familiar |
| `DELETE_FAMILY_MEMBER` | Eliminar familiar |
| `GET_PATIENT_PROFILE_INFO` | Perfil completo del paciente |
| `UPDATE_PATIENT_PROFILE` | Actualizar móvil/teléfono/EPS |

---

## 5. PÁGINAS DEL PANEL ADMIN (React)

| Ruta | Página | Funcionalidades |
|------|--------|-----------------|
| `/login` | Login | Autenticación email/contraseña |
| `/` | Dashboard | Stats (total requisitos, activos/inactivos, categorías), acciones rápidas |
| `/requirements` | Requirements | CRUD completo: buscador, filtro por categoría, toggle activo, selector de 30 iconos, modales edición/eliminación |
| `/banners` | Banners | CRUD + subida de imágenes, orden, toggle activo |
| `/mobiles` | Mobiles | CRUD + mapa Leaflet interactivo, arrastrar marcador GPS |
| `/points` | DonationPoints | CRUD + mapa Leaflet para puntos fijos |
| `/notifications` | Notifications | Compositor de notificaciones + envío + historial |

---

## 6. TECNOLOGÍAS PRINCIPALES

**Frontend:** React 19.2.5 · react-router-dom 7.14 · axios 1.15 · lucide-react · leaflet 1.9 · Vite 5.4 · TypeScript 5.6

**Backend:** NestJS 11 · TypeORM 0.3.28 · mssql 12.2 · passport-jwt · bcrypt · socket.io 4.8 · pdfkit 0.18 · sharp 0.34 · nodemailer 8.0

**Base de datos:** SQL Server (motor: `mssql`)

---

## 7. PATRONES Y CONVENCIONES

- **Modular**: Cada feature es un módulo NestJS autocontenido (controller, service, entity, dto, module)
- **Endpoints duales**: Rutas públicas (solo activos) y admin (todo, protegido con JWT)
- **Lógica en SP**: Operaciones pesadas delegadas a stored procedures de SQL Server
- **ORM desactivado**: `synchronize: false`, los cambios de esquema se hacen manualmente vía scripts SQL
- **Interceptor global**: Toda respuesta envuelta en `{ success, message, data }`
- **Auto-seed**: Requirements se auto-siembran con 5 registros si la tabla está vacía
- **CSS puro**: Sistema de diseño con variables CSS y clases reutilizables (sin Tailwind ni CSS-in-JS)
- **Idioma**: 100% español (UI, mensajes, errores)

---

## 8. PENDIENTE / OBSERVACIONES

- No hay migraciones automáticas de base de datos (todo manual vía SP)
- El panel admin no tiene proxy de desarrollo hacia el backend (accede directo a `localhost:3000`)
- Autenticación del admin usa JWT almacenado en `localStorage` como `easylab_admin_token`
- Integración Tharsis opera como proxy stateless (sesión por request)
- Certificados PDF generados con 3 templates: clásico, oro, hemoclasificación
