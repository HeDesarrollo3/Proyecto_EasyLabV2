# MÓDULO THARSIS — Estructura de Carga de Información de Donación

**API:** EasyLab v2 (NestJS 11)
**Sistema externo:** Tharsis — Banco de Sangre
**Ubicación:** `api-easylab-v2/src/tharsis/`

---

## 1. ARQUITECTURA DEL MÓDULO

```
src/tharsis/
├── tharsis.module.ts        # Definición del módulo NestJS
├── tharsis.controller.ts    # 5 endpoints REST (POST)
├── tharsis.service.ts       # Lógica de negocio + comunicación con Tharsis
└── dto/
    ├── search-poblador.dto.ts      # DTO para búsqueda de donante
    └── donaciones-poblador.dto.ts  # DTO para detalle/predonaciones/donaciones
```

---

## 2. FLUJO COMPLETO DE CARGA DE DONACIÓN

### 2.1 Diagrama de flujo

```
App Móvil/Admin
     │
     ▼
┌─────────────────────────────────────────────────────┐
│                API EasyLab (NestJS)                  │
│                                                      │
│  1. POST /tharsis/poblador                          │
│     └── Busca donante por documento                 │
│         └── Retorna: lista de pobladores + id       │
│                                                      │
│  2. POST /tharsis/poblador-detalle                  │
│     └── Obtiene datos completos + grupo sanguíneo   │
│         └── Retorna: ABO, Rh, datos personales      │
│                                                      │
│  3. POST /tharsis/predonaciones                     │
│     └── Obtiene predonaciones del donante           │
│         └── Retorna: lista de pre-donaciones        │
│                                                      │
│  4. POST /tharsis/donaciones                        │
│     └── Obtiene historial de donaciones             │
│         └── Retorna: lista de donaciones realizadas │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│           SISTEMA THARSIS (Externo)                  │
│  http://172.16.2.17:10044/datasnap/rest              │
│                                                      │
│  Autenticación:                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │ POST /TsmClaseServidorSeguridad/             │   │
│  │        "ValidarUsuario"/                     │   │
│  │ Body: { parametros: [USER, PASS, "", ""] }   │   │
│  │ ← Header: pragma: dssession=<session>        │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  Endpoints de negocio:                               │
│  ┌──────────────────────────────────────────────┐   │
│  │ ListaPoblador  → Búsqueda de donantes        │   │
│  │ Poblador       → Detalle + ABO/Rh           │   │
│  │ ListaPreDonacion → Predonaciones             │   │
│  │ ListaDonacion  → Historial de donaciones    │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 3. ENDPOINTS — ESTRUCTURA DE CARGA

### 3.1 Búsqueda de Donante

```
POST /tharsis/poblador
Content-Type: application/json
Auth: No requiere JWT
```

**DTO de entrada — `SearchPobladorDto`:**
```typescript
{
  idtipodocumento: string,      // Requerido — Tipo de documento (CC, CE, etc.)
  numerodocumento: string,      // Requerido — Número de documento
  nombrecompleto?: string,      = ""
  primernombre?: string,        = ""
  segundonombre?: string,       = ""
  primerapellido?: string,      = ""
  segundoapellido?: string,     = ""
  numeropaciente?: string,      = ""
  idexterno?: string,           = ""
  idpoblador?: number,          = -1
  pagina?: number,              = 1
  registros?: number            = 5
}
```

**Llamada a Tharsis:**
```
POST {THARSIS_URL}/TsmClaseServidorPuestoSangradoProduccion/"ListaPoblador"/
Headers:
  Content-Type: application/json
  Accept: application/json
  X-Requested-With: XMLHttpRequest
  Pragma: dssession=<session>
Body:
{
  accionelemento: "Buscar",
  elemento: { SearchPobladorDto }
}
```

**Respuesta:** Lista de pobladores encontrados con su `idpoblador` (clave para siguientes pasos).

---

### 3.2 Detalle del Donante + Grupo Sanguíneo

```
POST /tharsis/poblador-detalle
Content-Type: application/json
Auth: No requiere JWT
```

**DTO de entrada — `DonacionesPobladorDto`:**
```typescript
{
  idpoblador: number,     // Requerido — ID del donante (obtenido del paso anterior)
  pagina?: number,        = 1
  registros?: number      = 10
}
```

**Llamada a Tharsis:**
```
POST {THARSIS_URL}/TsmClaseServidorPuestoSangradoProduccion/"Poblador"/
Headers: (mismos)
Body:
{
  accionelemento: "Consultar",
  vistaelemento: "vjPobladorDonacion",
  elemento: { idpoblador: number }
}
```

**Respuesta:** Datos completos del donante:
```
{
  idpoblador: number,
  ...datos personales...,
  ...dirección...,
  ...contacto...,
  ABO: "A" | "B" | "AB" | "O",       // ← Grupo sanguíneo
  Rh: "Positivo" | "Negativo"         // ← Factor Rh
}
```

---

### 3.3 Predonaciones

```
POST /tharsis/predonaciones
Content-Type: application/json
Auth: No requiere JWT
```

**DTO de entrada:** `DonacionesPobladorDto`

**Llamada a Tharsis:**
```
POST {THARSIS_URL}/TsmClaseServidorPuestoSangradoProduccion/"ListaPreDonacion"/
Body:
{
  accionelemento: "Buscar",
  elemento: { idpoblador, pagina, registros }
}
```

**Respuesta:** Lista de predonaciones registradas (citas, screening pre-donación).

---

### 3.4 Historial de Donaciones

```
POST /tharsis/donaciones
Content-Type: application/json
Auth: No requiere JWT
```

**DTO de entrada:** `DonacionesPobladorDto`

**Llamada a Tharsis:**
```
POST {THARSIS_URL}/TsmClaseServidorPuestoSangradoProduccion/"ListaDonacion"/
Body:
{
  accionelemento: "Buscar",
  elemento: { idpoblador: number }
}
```
> Nota: a diferencia de predonaciones, este endpoint solo envía `{ idpoblador }` (sin página/registros).

**Respuesta:** Historial completo de donaciones realizadas por el donante.

---

## 4. GESTIÓN DE SESIÓN THARSIS

### 4.1 Autenticación Inicial

```
POST {THARSIS_URL}/TsmClaseServidorSeguridad/"ValidarUsuario"/
Body: { "parametros": ["SUPERVISOR", "Tharsis2024*", "", ""] }
```

**Respuesta (headers):**
```
pragma: dssession=434446.437173.137162,dssessionexpires=120000
```

**Procesamiento:**
1. Se extrae `dssession=434446.437173.137162` vía regex `/(dssession=[^,]+)/`
2. Se almacena en memoria como `private dssession: string | null`
3. Se usa en todas las llamadas posteriores como header `Pragma: dssession=<session>`

### 4.2 Ciclo de Vida de la Sesión

```
┌──────────────┐
│  Inicio App  │
└──────┬───────┘
       ▼
┌──────────────────┐     No (401/403)     ┌──────────────────┐
│  ¿dssession      │─────────────────────►│  login()         │
│  existe en       │                      │  (autenticar)    │
│  memoria?        │                      └────────┬─────────┘
└──────────────────┘                               │
       │ Sí                                         │
       ▼                                            │
┌──────────────────┐                                │
│  Llamada a       │  401/403/!ok                   │
│  Tharsis         ├──────────────────────────────► │
│  (negocio)       │                                │
└────────┬─────────┘                                │
         │ OK                                        │
         ▼                                           ▼
┌──────────────────┐                       ┌──────────────────┐
│  Retorna datos   │                       │  Re-autenticar   │
│  al cliente      │                       │  + reintentar    │
└──────────────────┘                       │  llamada         │
                                           └────────┬─────────┘
                                                    │
                                                    ▼
                                           ┌──────────────────┐
                                           │  Si falla otra   │
                                           │  vez → Error     │
                                           └──────────────────┘
```

- **La sesión se almacena en memoria** (no en BD ni caché externa)
- **Expira cada 2 minutos** (dssessionexpires=120000ms), pero no se renueva proactivamente
- **Re-autenticación automática:** si cualquier llamada recibe 401/403/!ok, se re-autentica y reintenta una vez

---

## 5. ESTRUCTURA DE DATOS INTERCAMBIADA

### 5.1 Mapeo de datos entre sistemas

| Fase | Entrada (App → API) | Salida (Tharsis → API → App) |
|------|---------------------|-------------------------------|
| **1. Búsqueda** | Tipo doc + Nro doc | Lista `[{ idpoblador, nombres, apellidos, ... }]` |
| **2. Detalle** | `idpoblador` | `{ idpoblador, ABO, Rh, datos personales, dirección, contacto }` |
| **3. Predonaciones** | `idpoblador` + paginación | `[{ fecha, tipo, estado, ... }]` |
| **4. Donaciones** | `idpoblador` | `[{ fecha, cantidad, tipo, hemoderivados, ... }]` |

### 5.2 Formato de respuesta

Todas las respuestas pasan por el interceptor global de la API:
```json
{
  "success": true,
  "message": "Operación realizada con éxito",
  "data": <respuesta de Tharsis>
}
```

---

## 6. CONFIGURACIÓN

### Variables de entorno (`.env`)

```
THARSIS_URL=http://172.16.2.17:10044/datasnap/rest
THARSIS_USER=SUPERVISOR
THARSIS_PASS=Tharsis2024*
```

### Endpoints Tharsis utilizados

| Endpoint externo | Propósito | Método interno |
|-----------------|-----------|----------------|
| `"ValidarUsuario"/` | Autenticación | `login()` |
| `"ListaPoblador"/` | Búsqueda de donantes | `searchPoblador()` |
| `"Poblador"/` | Detalle + grupo sanguíneo | `getPobladorDetalle()` |
| `"ListaPreDonacion"/` | Predonaciones | `getPreDonaciones()` |
| `"ListaDonacion"/` | Historial de donaciones | `getDonaciones()` |

> Todos los endpoints externos pertenecen al servicio `TsmClaseServidorPuestoSangradoProduccion`, excepto `ValidarUsuario` que pertenece a `TsmClaseServidorSeguridad`.

---

## 7. PATRÓN DE COMUNICACIÓN

```
fetch() nativo de Node — Sin Axios ni bibliotecas externas
├── Autenticación: POST con body { parametros: [user, pass, "", ""] }
├── Negocio: POST con body { accionelemento, elemento, vistaelemento? }
├── Header de sesión: Pragma: dssession=<session>
├── Header anti-CSRF: X-Requested-With: XMLHttpRequest
└── Reintento: 1 intento adicional tras re-autenticar en 401/403
```

### Manejo de errores

| Condición | Resultado |
|-----------|-----------|
| Login falla | `UnauthorizedException('No se pudo autenticar con Tharsis')` |
| Búsqueda falla | `InternalServerErrorException('Error al consultar el poblador en Tharsis')` |
| Detalle falla | `InternalServerErrorException('Error al consultar los detalles del poblador en Tharsis')` |
| Predonaciones fallan | `InternalServerErrorException('Error al consultar las pre-donaciones en Tharsis')` |
| Donaciones fallan | `InternalServerErrorException('Error al consultar las donaciones en Tharsis')` |

---

## 8. FLUJO TÍPICO DESDE LA APP MÓVIL

```
Paso 1: Buscar donante
  POST /tharsis/poblador
  Body: { idtipodocumento: "CC", numerodocumento: "12345678" }
  → Obtiene idpoblador de la lista

Paso 2: Obtener grupo sanguíneo
  POST /tharsis/poblador-detalle
  Body: { idpoblador: 12345 }
  → Obtiene ABO + Rh + datos personales

Paso 3: Ver historial de donaciones
  POST /tharsis/donaciones
  Body: { idpoblador: 12345 }
  → Obtiene todas las donaciones registradas
```
