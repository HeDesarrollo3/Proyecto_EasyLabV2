# Guía EasyLab v2: proyecto completo + adopción SDD con OpenSpec

**Versión:** 1.1  
**Fecha:** mayo 2026  
**Audiencia:** equipo de desarrollo EasyLab (móvil, API, admin)

> **Estado:** OpenSpec inicializado en la raíz. Specs baseline de autenticación en [`openspec/specs/`](../openspec/specs/). Change activo: `bootstrap-auth-specs`.

---

## Tabla de contenidos

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [¿Se puede adaptar a SDD con OpenSpec?](#2-se-puede-adaptar-a-sdd-con-openspec)
3. [Arquitectura del proyecto](#3-arquitectura-del-proyecto)
4. [Cómo usar el proyecto hoy (sin OpenSpec)](#4-cómo-usar-el-proyecto-hoy-sin-openspec)
5. [Qué es SDD y OpenSpec](#5-qué-es-sdd-y-openspec)
6. [Plan paso a paso para adoptar OpenSpec](#6-plan-paso-a-paso-para-adoptar-openspec)
7. [Estructura de especificaciones recomendada](#7-estructura-de-especificaciones-recomendada)
8. [Flujo de trabajo diario con OPSX](#8-flujo-de-trabajo-diario-con-opsx)
9. [Ejemplo práctico en EasyLab](#9-ejemplo-práctico-en-easylab)
10. [Riesgos, deuda técnica y prerequisitos](#10-riesgos-deuda-técnica-y-prerequisitos)
11. [Checklist de inicio rápido](#11-checklist-de-inicio-rápido)
12. [Referencias](#12-referencias)

---

## 1. Resumen ejecutivo

**EasyLab v2** es un monorepo con **tres aplicaciones** que comparten un backend:

| Carpeta | Qué es | Stack principal |
|---------|--------|-----------------|
| `EasyLab-V2/` | App móvil para pacientes | Expo 54, React Native, Expo Router |
| `api-easylab-v2/` | API REST + WebSockets | NestJS 11, TypeORM, SQL Server |
| `EasyLabAdmin/` | Panel administrativo web | React 19, Vite |

**Conclusión sobre SDD/OpenSpec:** **Sí, el proyecto es adaptable** a Specification-Driven Development (SDD) con [OpenSpec](https://openspec.dev/). OpenSpec está pensado precisamente para **codebases maduros (brownfield)** como este: no exige reescribir todo, sino ir documentando capacidades y planificando cambios con specs versionadas en Git.

**Estado actual respecto a specs:**

- No existe carpeta `openspec/`
- No hay OpenAPI/Swagger
- El “contrato” real está repartido entre: DTOs NestJS, stored procedures en SQL Server, `Config.ts` en móvil y llamadas `fetch`/Axios dispersas
- Tests automatizados son mínimos (scaffold en API; casi nada en móvil y admin)

Por eso OpenSpec aporta valor alto: centraliza **qué debe hacer el sistema** antes de que el asistente de IA o el equipo modifiquen código en tres repos lógicos a la vez.

---

## 2. ¿Se puede adaptar a SDD con OpenSpec?

### Sí — y encaja bien por estas razones

1. **Monorepo multi-superficie:** Una funcionalidad (ej. “puntos de donación en mapa”) toca API + móvil + a veces admin. OpenSpec permite un `change` que liste tareas en los tres sin perder el acuerdo en `proposal.md` y `specs/`.
2. **Dominios claros:** Auth, pacientes, contenido CMS, Tharsis, notificaciones, certificados PDF — cada uno puede ser una carpeta `openspec/specs/<dominio>/spec.md`.
3. **Brownfield-first:** OpenSpec no pide generar 200 specs el día 1; se crean **al ritmo de los cambios** (`/opsx:propose`).
4. **Cursor ya es compatible:** OpenSpec ofrece comandos slash nativos en Cursor (`/opsx:propose`, `/opsx:apply`, etc.).

### Retos específicos de EasyLab (a tener en cuenta en las specs)

| Reto | Impacto en SDD | Qué hacer en la spec |
|------|----------------|----------------------|
| Lógica en **stored procedures** | La spec HTTP no basta | Documentar SP, parámetros, errores y reglas de negocio en `design.md` |
| **Tharsis** (API externa de banco de sangre) | Comportamiento dependiente de terceros | Spec de integración + escenarios de fallo/timeouts |
| Rutas **sin JWT** (`tharsis`, `certificates`, `notifications/history`) | Riesgo de seguridad | Requirement explícito: quién puede llamar qué |
| **Home service** solo en AsyncStorage (móvil) | No hay API | Spec `mobile-ui` o `home-service` marcando “local-only” |
| README móvil con **conflicto de merge** | Onboarding roto | Arreglar antes de onboarding con specs |
| Sin `.env.example` | Configuración opaca | Añadir y referenciar en spec `deployment` |

### No es un “cambio de framework”

SDD con OpenSpec **no sustituye** NestJS, Expo ni SQL Server. Añade una capa de **planificación y requisitos persistentes** encima del flujo que ya usan. El código sigue siendo la implementación; la spec es la fuente de verdad del **comportamiento esperado**.

---

## 3. Arquitectura del proyecto

### 3.1 Vista general

```mermaid
flowchart TB
    subgraph clients [Clientes]
        M[EasyLab-V2 Móvil]
        A[EasyLabAdmin Web]
    end

    subgraph api [api-easylab-v2]
        N[NestJS API :3000]
        WS[Socket.IO Gateway]
        UP[/uploads estáticos/]
    end

    subgraph data [Datos]
        SQL[(SQL Server)]
        SP[Stored Procedures]
        ORM[TypeORM Entities]
    end

    subgraph external [Externos]
        TH[Tharsis API]
        MAIL[SMTP / Nodemailer]
    end

    M -->|REST + JWT| N
    M -->|WebSocket| WS
    A -->|REST + JWT| N
    N --> SQL
    N --> SP
    N --> ORM
    N --> TH
    N --> MAIL
    N --> UP
```

### 3.2 Módulos del backend (`api-easylab-v2`)

| Módulo | Prefijo | Autenticación típica |
|--------|---------|---------------------|
| Auth | `/auth` | Público (login/register); JWT en change-password |
| Patients | `/patients` | JWT en todas las rutas |
| Tharsis | `/tharsis` | **Sin JWT** (proxy externo) |
| Certificates | `/certificates` | **Sin JWT** (PDF donación) |
| Requirements | `/requirements` | GET público; CRUD admin con JWT |
| Banners | `/banners` | GET público; admin + upload con JWT |
| Points | `/points` | GET mapa público; admin con JWT |
| Mobiles | `/mobiles` | GET unidades activas público; admin con JWT |
| Notifications | `/notifications` | GET history **público**; POST send con JWT |
| Mail | (servicio interno) | Usado por auth |

**Contrato global de respuestas:**

- Éxito: `{ success, message, data }` (interceptor global)
- Error: `{ success: false, statusCode, timestamp, path, message, details?, patientId? }`

Cualquier spec de API debe asumir este envoltorio salvo endpoints que devuelven binario (PDF).

### 3.3 App móvil (`EasyLab-V2`)

- **Routing:** Expo Router en `app/`; pantallas en `pages/`.
- **Grupos de rutas:**
  - `(auth)/` — login, registro (3 pasos), verificación email, recuperación contraseña
  - `(tabs)/` — home, historial, soporte, perfil
  - Stack — pedidos, familia, donaciones, mapa, notificaciones, etc.
- **Estado global:**
  - `context/AuthContext.tsx` — JWT, perfil, familia
  - `context/NotificationContext.tsx` — lista local + evento `new_notification` por socket
  - `context/ServiceContext.tsx` — pedidos “servicio a domicilio” **solo en AsyncStorage**
- **Config:** `constants/Config.ts` — `API_BASE_URL` (IP LAN en desarrollo)

### 3.4 Admin (`EasyLabAdmin`)

Rutas en `src/App.tsx`:

- `/login`
- `/` dashboard
- `/requirements`, `/banners`, `/mobiles`, `/points`, `/notifications`

Cliente HTTP: `src/api.ts` — base `http://localhost:3000`, token en `localStorage` (`easylab_admin_token`).

### 3.5 Acceso a datos (crítico para specs)

- **TypeORM:** banners, requirements, points, mobile_units, notifications
- **Stored procedures:** auth, pacientes, parte de points/mobiles

Las specs de `auth` y `patients` **deben nombrar los SP** y sus resultados, no solo los endpoints REST.

---

## 4. Cómo usar el proyecto hoy (sin OpenSpec)

### 4.1 Requisitos previos

- **Node.js 20+** (LTS)
- **SQL Server** accesible con credenciales en `.env` del API
- **Expo Go** en el teléfono (desarrollo móvil)
- Misma red Wi‑Fi para móvil y PC (API en IP LAN)

### 4.2 Orden de arranque en desarrollo local

```text
1. Base de datos SQL Server (esquema + SP actualizados)
2. api-easylab-v2 → npm install → npm run start:dev  (puerto 3000)
3. EasyLab-V2 → ajustar API_BASE_URL en constants/Config.ts → npm start
4. EasyLabAdmin (opcional) → npm install → npm run dev
```

### 4.3 API (`api-easylab-v2`)

```bash
cd api-easylab-v2
npm install
# Crear .env con: DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE,
# JWT secrets, THARSIS_URL, THARSIS_USER, THARSIS_PASS, configuración mail
npm run start:dev    # desarrollo con hot reload
npm run build        # compilación producción
npm run start:prod   # ejecutar compilado
npm run test         # tests unitarios (limitados hoy)
npm run test:e2e     # e2e básico
```

Scripts de mantenimiento DB (raíz de `api-easylab-v2/`): `add_hours.js`, `update_sp.js`, `check_sp.js`, `check_constraints.js`, `drop_constraint.js` — ejecutar solo cuando el equipo indique cambios de esquema/SP.

### 4.4 Móvil (`EasyLab-V2`)

```bash
cd EasyLab-V2
npm install
# Editar constants/Config.ts → API_BASE_URL = http://<TU_IP_LAN>:3000
npm start              # o: npx expo start
npx expo start -c      # limpiar caché
npx tsc --noEmit       # verificar TypeScript
npm run android        # emulador Android
npm run ios            # simulador iOS (macOS)
```

**Importante:** Resolver el conflicto de merge en `EasyLab-V2/README.md` (bloques `<<<<<<< HEAD` / `>>>>>>>`) y conservar solo la documentación en español de Expo.

### 4.5 Admin (`EasyLabAdmin`)

```bash
cd EasyLabAdmin
npm install
npm run dev      # servidor Vite desarrollo
npm run build    # salida estática en dist/
npm run preview  # previsualizar build
```

Login admin: usar credenciales válidas contra `POST /auth/login` del API; el panel guarda el JWT en `localStorage`.

### 4.6 Probar notificaciones en tiempo real

1. API en marcha con gateway Socket.IO
2. Móvil conectado con `utils/socket.ts` apuntando al mismo `API_BASE_URL`
3. Desde admin o `POST /notifications/send` (con JWT) enviar notificación
4. El móvil escucha `new_notification` y actualiza `NotificationContext`

### 4.7 Variables de entorno recomendadas (API)

Crear `api-easylab-v2/.env.example` (y copiar a `.env` local):

```env
DB_HOST=
DB_PORT=1433
DB_USERNAME=
DB_PASSWORD=
DB_DATABASE=
JWT_SECRET=
JWT_EXPIRES_IN=
THARSIS_URL=
THARSIS_USER=
THARSIS_PASS=
# Mail (según mail.module)
MAIL_HOST=
MAIL_USER=
MAIL_PASS=
```

---

## 5. Qué es SDD y OpenSpec

### Specification-Driven Development (SDD)

Metodología en la que **la especificación es el activo principal**: se acuerda el comportamiento (requisitos, escenarios, restricciones) **antes** o **en paralelo** con la implementación, y esa spec **permanece en el repositorio** — no solo en el historial del chat con la IA.

Beneficios en equipos con IA:

- Menos alucinaciones (contexto acotado por tarea)
- Alineación humano–IA antes del código
- Onboarding: leer `openspec/specs/` antes que 50 archivos sueltos
- PRs revisables a nivel de **intención** (delta de specs)

### OpenSpec

Framework open source ([Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec), MIT) que implementa SDD con:

| Ruta | Contenido |
|------|-----------|
| `openspec/specs/<capability>/spec.md` | Specs vivas del sistema (estado actual deseado) |
| `openspec/changes/<change-id>/` | Propuesta de cambio: `proposal.md`, `design.md`, `tasks.md`, deltas en `specs/` |
| `openspec/changes/archive/` | Cambios completados (historial) |

### Flujo OPSX (Cursor)

Perfil **core** (por defecto):

| Comando | Acción |
|---------|--------|
| `/opsx:explore` | Investigar requisitos poco claros |
| `/opsx:propose "idea"` | Crear change + artefactos de planificación |
| `/opsx:apply` | Implementar tareas de `tasks.md` |
| `/opsx:sync` | Opcional: fusionar deltas al spec principal |
| `/opsx:archive` | Archivar change terminado |

Perfil **expandido** (más control): `/opsx:new`, `/opsx:continue`, `/opsx:ff`, `/opsx:verify`, `/opsx:bulk-archive`, `/opsx:onboard` — activar con `openspec config profile` y `openspec update`.

**Filosofía:** acciones fluidas, no fases rígidas. Puedes volver a editar `proposal.md` o `spec.md` en cualquier momento.

---

## 6. Plan paso a paso para adoptar OpenSpec

### Fase 0 — Preparación del repositorio (1–2 días)

| Paso | Acción | Responsable |
|------|--------|-------------|
| 0.1 | Resolver merge en `EasyLab-V2/README.md` | Dev móvil |
| 0.2 | Crear `README.md` en la **raíz** del monorepo explicando las 3 apps y orden de arranque | Tech lead |
| 0.3 | Añadir `api-easylab-v2/.env.example` | Backend |
| 0.4 | Acordar convención de ramas Git (ej. `feature/<change-id>` alineada con OpenSpec) | Equipo |

### Fase 1 — Instalar OpenSpec (30 minutos)

En la **raíz** del monorepo `Proyecto_EasyLab-v2`:

```bash
npm install -g @fission-ai/openspec@latest
cd D:\WORKSPACE\Proyecto_EasyLab-v2
openspec init
```

Esto crea la carpeta `openspec/` y configura integración con Cursor (comandos slash).

Opcional — perfil expandido:

```bash
openspec config profile
openspec update
```

### Fase 2 — Primera spec “ancla” (2–4 horas)

No intentes documentar todo el sistema. Elige **un dominio estable y crítico**:

**Recomendación:** `auth` o `content` (banners/requirements — más TypeORM, menos SP).

En Cursor:

```text
/opsx:propose "Documentar especificación base de autenticación JWT y flujos register/login/reset para EasyLab API y clientes móvil/admin"
```

Revisa y edita manualmente:

- `openspec/changes/<id>/proposal.md` — alcance y fuera de alcance
- `openspec/changes/<id>/specs/` — requirements con formato **SHALL** y escenarios **GIVEN/WHEN/THEN**
- `openspec/changes/<id>/design.md` — JWT, SP involucrados, envoltorio `{ success, message, data }`
- `openspec/changes/<id>/tasks.md` — tareas pequeñas y verificables

Cuando el contenido refleje la realidad deseada:

```text
/opsx:apply
/opsx:sync      # si usas deltas
/opsx:archive
```

Tras archivar, las specs consolidadas quedan en `openspec/specs/auth-login/` (o el nombre que defina el esquema).

### Fase 3 — Mapa de dominios (1 semana, incremental)

Crear o proponer specs en este orden sugerido:

| Orden | Dominio OpenSpec | Cubre |
|-------|------------------|--------|
| 1 | `auth-*` | Register, login, verify, reset, change-password |
| 2 | `patients-*` | Perfil, direcciones, familia + SP |
| 3 | `content-*` | Banners, requirements, points, mobiles |
| 4 | `notifications-*` | REST + WebSocket + comportamiento móvil |
| 5 | `tharsis-*` | Integración externa |
| 6 | `certificates-*` | PDF donación |
| 7 | `mobile-routing` | Expo Router, guards (opcional) |
| 8 | `admin-screens` | Qué pantalla llama a qué API (opcional) |
| 9 | `home-service` | Estado local AsyncStorage hasta haya API |

### Fase 4 — Nuevo desarrollo solo vía change (hábito de equipo)

Para **cada** feature o bug con impacto multi-app:

1. `/opsx:explore` — si los requisitos son vagos
2. `/opsx:propose "descripción corta"` — generar artefactos
3. Revisión humana de `proposal.md` y deltas de spec (**obligatorio**)
4. `/opsx:apply` — implementación guiada por `tasks.md`
5. Prueba manual o test automatizado según `tasks.md`
6. `/opsx:archive` — dejar historial y specs actualizadas

### Fase 5 — Mejoras opcionales alineadas con SDD

- Generar **OpenAPI** desde NestJS como artefacto **derivado** de las specs (no al revés)
- Endurecer tests e2e con el bootstrap real (`main.ts` + interceptores)
- CI: lint + test + validación de que cambios en `openspec/changes/` tienen spec delta
- Mover claves (Google Maps en `app.json`) a secretos EAS / env

---

## 7. Estructura de especificaciones recomendada

Árbol objetivo en la raíz del monorepo:

```text
openspec/
├── specs/
│   ├── auth-login/
│   │   └── spec.md
│   ├── auth-session/
│   │   └── spec.md
│   ├── patients-profile/
│   │   └── spec.md
│   ├── patients-family/
│   │   └── spec.md
│   ├── content-banners/
│   ├── content-requirements/
│   ├── content-points/
│   ├── content-mobiles/
│   ├── notifications-push/
│   ├── integration-tharsis/
│   └── certificates-donation/
├── changes/
│   ├── add-family-member-v2/    # ejemplo change activo
│   │   ├── proposal.md
│   │   ├── design.md
│   │   ├── tasks.md
│   │   └── specs/               # deltas
│   └── archive/
└── config/                      # según versión OpenSpec
```

### Plantilla mínima de requirement (copiar en cada spec)

```markdown
### Requirement: [Nombre corto]

El sistema SHALL [comportamiento observable].

#### Scenario: [Caso feliz]

- GIVEN [precondición]
- WHEN [acción]
- THEN [resultado]
- AND [resultado adicional si aplica]

#### Scenario: [Error / borde]

- GIVEN ...
- WHEN ...
- THEN ...
```

### Qué incluir en `design.md` para EasyLab

- Endpoints REST afectados (método, ruta, JWT sí/no)
- Stored procedures: nombre, parámetros, códigos de error
- Pantallas móvil: ruta Expo (`app/...`) y archivo `pages/...`
- Pantallas admin: ruta React Router
- Migraciones/scripts: si se usa `update_sp.js` u otro
- Decisiones de seguridad (anotar ADR breve si aplica)

---

## 8. Flujo de trabajo diario con OPSX

```mermaid
sequenceDiagram
    participant Dev as Desarrollador
    participant OS as OpenSpec / Cursor
    participant Git as Repositorio Git
    participant Code as EasyLab código

    Dev->>OS: /opsx:propose "nueva funcionalidad"
    OS->>Git: openspec/changes/.../ proposal, design, tasks, spec deltas
    Dev->>Dev: Revisar y ajustar artefactos
    Dev->>OS: /opsx:apply
    OS->>Code: Cambios en api / móvil / admin
    Dev->>Dev: Probar (Expo + API + Admin)
    Dev->>OS: /opsx:archive
    OS->>Git: Mover a archive + actualizar openspec/specs/
    Dev->>Git: commit + PR con spec y código
```

### Buenas prácticas

1. **Un change = un objetivo** — evita mezclar “notificaciones + familia + mapa” en un solo propose.
2. **Leer specs antes de codear** — el agente y tú usan el mismo contexto.
3. **Actualizar spec cuando el alcance cambie** — SDD no es waterfall; es spec viva.
4. **Contexto limpio en Cursor** — nueva sesión para `/opsx:apply` en changes grandes.
5. **PRs** — incluir en la descripción el `change-id` y enlace al `proposal.md`.
6. **No sustituir tickets Jira/Azure** — la spec define comportamiento; el ticket define prioridad y sprint.

---

## 9. Ejemplo práctico en EasyLab

### Caso: “Marcar notificación como leída en móvil y persistir en API”

**1. Explorar (opcional)**

```text
/opsx:explore
Quiero que las notificaciones leídas en móvil se sincronicen con el backend y el admin vea métricas básicas.
```

**2. Proponer**

```text
/opsx:propose "Notificaciones leídas: endpoint PATCH en API, actualización NotificationContext y spec de evento socket"
```

**3. Revisar artefactos generados**

- `proposal.md` — solo móvil + API o también admin dashboard?
- `specs/notifications-push/spec.md` — delta con Requirement “Mark as read”
- `tasks.md` — ejemplo de desglose:
  - Tarea 1: Añadir columna/flag en entidad notifications (TypeORM)
  - Tarea 2: `PATCH /notifications/:id/read` con JWT
  - Tarea 3: Actualizar `NotificationContext.tsx`
  - Tarea 4: Probar socket + REST juntos

**4. Implementar**

```text
/opsx:apply
```

**5. Verificar manualmente**

- API `start:dev`
- Enviar notificación con admin
- Abrir en móvil, marcar leída, reiniciar app — debe persistir

**6. Archivar**

```text
/opsx:archive
```

---

## 10. Riesgos, deuda técnica y prerequisitos

| Elemento | Estado | Acción antes de escalar SDD |
|----------|--------|----------------------------|
| README móvil | Conflicto merge | Resolver |
| README raíz | Ausente | Crear índice monorepo |
| `.env.example` | Ausente | Documentar variables API |
| Tests | Casi vacíos | Añadir tests críticos por dominio en `tasks.md` |
| Endpoints abiertos | Tharsis, certificates, notification history | Spec de seguridad + plan de endurecimiento |
| Tipos duplicados móvil | `AuthContext` vs `types.ts` | Unificar en un change dedicado |
| e2e API | Puede no reflejar interceptores | Ajustar o documentar excepción |
| Claves en `app.json` | Google Maps | Mover a secretos |

---

## 11. Checklist de inicio rápido

### Hoy (setup técnico)

- [ ] SQL Server accesible y API arranca con `npm run start:dev`
- [ ] `API_BASE_URL` correcto en `EasyLab-V2/constants/Config.ts`
- [ ] Expo Go muestra la app en dispositivo
- [ ] (Opcional) Admin en `npm run dev` y login funcional

### Esta semana (OpenSpec)

- [ ] `npm install -g @fission-ai/openspec@latest`
- [ ] `openspec init` en raíz `Proyecto_EasyLab-v2`
- [ ] Resolver README móvil y crear README raíz
- [ ] Primer `/opsx:propose` en dominio **auth** o **content**
- [ ] Archivar primer change y confirmar `openspec/specs/` en Git

### Este mes (madurez SDD)

- [ ] 3–5 dominios con `spec.md` consolidados
- [ ] Regla de equipo: ningún feature mediano sin `change-id`
- [ ] `.env.example` + guía de despliegue mínima
- [ ] Lista de SP documentada en `design.md` de patients/auth

---

## 12. Referencias

- OpenSpec sitio oficial: https://openspec.dev/
- Repositorio: https://github.com/Fission-AI/OpenSpec
- Flujo OPSX: https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md
- Workflows: https://github.com/Fission-AI/OpenSpec/blob/main/docs/workflows.md
- Instalación: `npm install -g @fission-ai/openspec@latest`

---

## Apéndice A — Inventario rápido de endpoints API

**Auth:** `POST /auth/register`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password`, `/verify-reset-code`; `POST /auth/change-password` (JWT)

**Patients (JWT):** `POST /patients/profile-data`, `PATCH /patients/update-profile`; familia: `POST|GET|GET :id|PATCH|DELETE /patients/family...`

**Tharsis (sin JWT):** `POST /tharsis/login`, `/poblador`, `/poblador-detalle`, `/predonaciones`, `/donaciones`

**Certificates (sin JWT):** `POST /certificates/donation` → PDF

**Requirements:** `GET /requirements` (público); admin con JWT

**Banners:** `GET /banners` (público); admin + upload con JWT

**Points:** `GET /points/map` (público); admin con JWT

**Mobiles:** `GET /mobiles` (público); admin con JWT

**Notifications:** `GET /notifications/history` (público); `POST /notifications/send` (JWT)

**Health:** `GET /`

---

## Apéndice B — Comandos útiles por carpeta

| Carpeta | Comando | Uso |
|---------|---------|-----|
| `api-easylab-v2` | `npm run start:dev` | Desarrollo API |
| `api-easylab-v2` | `npm run test` | Unit tests |
| `EasyLab-V2` | `npm start` | Expo |
| `EasyLab-V2` | `npx tsc --noEmit` | Tipos |
| `EasyLabAdmin` | `npm run dev` | Admin local |
| Raíz | `openspec init` | Inicializar SDD |
| Cursor | `/opsx:propose "..."` | Nuevo cambio spec-driven |

---

*Documento generado para el equipo EasyLab v2. Para ampliar un dominio concreto (auth, patients, Tharsis), abrir un change OpenSpec y referenciar este archivo en `proposal.md`.*
