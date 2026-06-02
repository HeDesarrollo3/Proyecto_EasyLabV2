# INFORME TÉCNICO - API EasyLab v2 (NestJS)

**Enfoque:** Módulo Tharsis · Módulos trabajados por Ing Andres
**Fecha:** 12/05/2026
**Ubicación:** `api-easylab-v2/`

---

## 1. MÓDULO THARSIS — Integración con Banco de Sangre

### 1.1 Descripción

Proxy de integración con el sistema externo **Tharsis** (banco de sangre) ubicado en `http://172.16.2.17:10044/datasnap/rest`. Permite consultar datos de pobladores (donantes), predonaciones y donaciones desde la aplicación EasyLab.

### 1.2 Endpoints Creados

| Método | Ruta | DTO | Propósito |
|--------|------|-----|-----------|
| POST | `/tharsis/login` | — | Autenticación manual contra Tharsis |
| POST | `/tharsis/poblador` | `SearchPobladorDto` | Búsqueda de donante por tipo/número documento, nombre, etc. |
| POST | `/tharsis/poblador-detalle` | `DonacionesPobladorDto` | Detalle completo del donante + grupo sanguíneo ABO/Rh |
| POST | `/tharsis/predonaciones` | `DonacionesPobladorDto` | Listado de predonaciones del donante |
| POST | `/tharsis/donaciones` | `DonacionesPobladorDto` | Historial de donaciones del donante |

> Todos son POST (incluso consultas), sin autenticación JWT, respuesta HTTP 200.

### 1.3 Flujo de Autenticación con Tharsis

```
POST {THARSIS_URL}/TsmClaseServidorSeguridad/"ValidarUsuario"/
Body: { "parametros": ["SUPERVISOR", "Tharsis2024*", "", ""] }

← Response header: pragma: dssession=434446.437173.137162,dssessionexpires=120000
  → Se extrae dssession=... con regex
  → Se almacena en memoria (private dssession: string | null)
```

- **Re-autenticación automática**: Si una llamada recibe HTTP 401/403 o `!response.ok`, se re-autentica y reintenta una vez.
- **Expiración no monitoreada**: El valor `dssessionexpires` (2 min) se recibe pero no se usa para renovación proactiva — solo se renueva al fallar.

### 1.4 Llamadas a Tharsis — Detalle

#### 1.4.1 `searchPoblador` — Búsqueda de donante

```
POST {THARSIS_URL}/TsmClaseServidorListas/"ListaPoblador"/
Headers: X-Requested-With: XMLHttpRequest, Pragma: dssession=<session>
Body: { accionelemento: "Buscar", elemento: { SearchPobladorDto } }

DTO SearchPobladorDto:
  idtipodocumento: string (requerido)
  numerodocumento: string (requerido)
  nombrecompleto?    = ""
  primernombre?      = ""
  segundonombre?     = ""
  primerapellido?    = ""
  segundoapellido?   = ""
  numeropaciente?    = ""
  idexterno?         = ""
  idpoblador?        = -1
  pagina?            = 1
  registros?         = 5
```

#### 1.4.2 `getPobladorDetalle` — Detalle + Grupo Sanguíneo

```
POST {THARSIS_URL}/TsmClaseServidorMaestros/"Poblador"/
Body: {
  accionelemento: "Consultar",
  vistaelemento: "vjPobladorDonacion",
  elemento: { idpoblador: number }
}

Retorna: Datos completos del donante incluyendo:
  - ABO (A, B, AB, O)
  - Rh (Positivo, Negativo)
  - Datos personales, contacto, dirección
```

#### 1.4.3 `getPreDonaciones` — Predonaciones

```
POST {THARSIS_URL}/TsmClaseServidorListas/"ListaPreDonacion"/
Body: { accionelemento: "Buscar", elemento: { idpoblador, pagina, registros } }
```

#### 1.4.4 `getDonaciones` — Historial de Donaciones

```
POST {THARSIS_URL}/TsmClaseServidorListas/"ListaDonacion"/
Body: { accionelemento: "Buscar", elemento: { idpoblador, pagina, registros } }
```

### 1.5 Manejo de Errores

| Escenario | Excepción |
|-----------|-----------|
| Fallo de autenticación | `UnauthorizedException('No se pudo autenticar con Tharsis')` |
| Error al consultar poblador | `InternalServerErrorException('Error al consultar el poblador en Tharsis')` |
| Error al consultar detalle | `InternalServerErrorException('Error al consultar el detalle del poblador en Tharsis')` |
| Error en predonaciones | `InternalServerErrorException('Error al consultar las pre-donaciones en Tharsis')` |
| Error en donaciones | `InternalServerErrorException('Error al consultar las donaciones en Tharsis')` |

---

## 2. MÓDULOS TRABAJADOS POR ING ANDRES

Según historial de Git (`git shortlog -sn`), los commits de **Ing Andres** (3 commits) y **DiegoVergel** (4 commits). A continuación los módulos desarrollados por Ing Andres:

### 2.1 Banners (`src/banners/`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/banners` | Público | Banners activos ordenados |
| GET | `/banners/admin` | JWT | Todos los banners |
| POST | `/banners` | JWT | Crear banner con imagen (Sharp → 1024×512) |
| PATCH | `/banners/:id` | JWT | Actualizar metadatos |
| DELETE | `/banners/:id` | JWT | Eliminar banner |

**Entity:** `banners` — id, title, imageUrl, linkUrl, isActive, sort_order, createdAt

### 2.2 Mobiles / Unidades Móviles (`src/mobiles/`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/mobiles` | Público | Unidades activas |
| GET | `/mobiles/units` | JWT | Todas las unidades |
| POST | `/mobiles/units` | JWT | Crear (via `SP_MOBILE_UNITS_UPSERT`) |
| PATCH | `/mobiles/units/:id` | JWT | Actualizar |
| DELETE | `/mobiles/units/:id` | JWT | Eliminar |
| PATCH | `/mobiles/location/:id` | JWT | Actualizar GPS |

**Entity:** `mobile_units` — id, name, plate, isActive, gps_id, latitude, longitude, last_address, hours, last_update

### 2.3 Points / Puntos de Donación (`src/points/`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/points/map` | Público | Puntos fijos activos + móviles con GPS (mapa unificado) |
| GET | `/points/admin` | JWT | Todos los puntos |
| POST | `/points` | JWT | Crear (via `SP_POINTS_UPSERT`) |
| PATCH | `/points/:id` | JWT | Actualizar |
| DELETE | `/points/:id` | JWT | Eliminar |

**Entity:** `donation_points` — id, name, address, latitude, longitude, phone, hours, type (FIXED/MOBILE), mobileUnitId, isActive

### 2.4 Notifications (`src/notifications/`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/notifications/history` | Público | Historial de notificaciones |
| POST | `/notifications/send` | JWT | Enviar notificación masiva vía WebSocket + log en DB |

**Entity:** `notifications_log` — id, title, body, sentAt, target
**WebSocket Gateway:** `NotificationsGateway` — emite evento `new_notification` a todos los clientes conectados vía Socket.IO

### 2.5 Certificates (`src/certificates/`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/certificates/donation` | Público | Genera certificado PDF de donación |

**Templates:** 3 plantillas PNG (`assets/templates/`):
- `clasico` — Clásico
- `oro` — Oro
- `hemoclasificacion` — Hemoclasificación

**Librería:** PDFKit — superpone texto (nombre, ID, grupo sanguíneo, fecha) + firma (`firma.png`) sobre el template.

### 2.6 Stored Procedures Creados/Mantenidos

| SP | Módulo | Propósito |
|----|--------|-----------|
| `SP_MOBILE_UNITS_UPSERT` | Mobiles | Insert/Update unidades móviles |
| `SP_POINTS_UPSERT` | Points | Insert/Update puntos de donación |

### 2.7 Scripts de Mantenimiento BD

| Script | Ubicación | Propósito |
|--------|-----------|-----------|
| `add_hours.js` | `api-easylab-v2/` | `ALTER TABLE mobile_units ADD hours NVARCHAR(100) NULL` |
| `check_sp.js` | `api-easylab-v2/` | Visualizar definición de `SP_MOBILE_UNITS_UPSERT` |
| `update_sp.js` | `api-easylab-v2/` | Crear/actualizar `SP_MOBILE_UNITS_UPSERT` |
| `check_constraints.js` | `api-easylab-v2/` | Consultar constraints de `mobile_units` |
| `drop_constraint.js` | `api-easylab-v2/` | Eliminar constraint único de `mobile_units.gps_id` |

---

## 3. MÓDULOS NO TRABAJADOS POR ING ANDRES

| Módulo | Desarrollador | Descripción |
|--------|---------------|-------------|
| **Auth** | DiegoVergel | Autenticación JWT, registro, verificación OTP, recuperación contraseña |
| **Patients** | DiegoVergel | Perfil paciente + CRUD familiares |

---

## 4. HISTORIAL DE COMMITS (Ing Andres)

| Commit | Descripción | Fecha |
|--------|-------------|-------|
| `d341576` | Actualización banners, puntos fijos, móviles y notificaciones | 2026-05-06 |
| `ca2d485` | Mis cambios en auditoría | — |
| `3a9c271` | Integración Tharsis: endpoint poblador-detalle para grupo sanguíneo | 2026-04-22 |
| *(certificates aparece bajo Ing Andres en git log)* | Certificados PDF | 2026-04-22 |

---

## 5. INFRAESTRUCTURA COMPARTIDA

### Interceptor Global (`TransformInterceptor`)
```json
{ "success": true, "message": "Operación realizada con éxito", "data": <actual_data> }
```

### Filtro de Excepción Global (`HttpExceptionFilter`)
```json
{ "success": false, "statusCode": 4xx/5xx, "message": "...", "details": null }
```

### Validación Global
`ValidationPipe` con `whitelist`, `transform`, `forbidNonWhitelisted: false`

### CORS
Habilitado para `http://localhost:5173` (Vite dev server)
