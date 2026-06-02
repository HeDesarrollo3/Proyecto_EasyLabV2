# INFORME TÉCNICO - EasyLabAdmin (Panel Administrativo)

**Fecha:** 12/05/2026
**Stack:** React 19 + TypeScript 5.6 + Vite 5.4
**Ubicación:** `EasyLabAdmin/`

---

## 1. DESCRIPCIÓN GENERAL

Panel administrativo SPA para gestionar una aplicación móvil de donación de sangre. Permite CRUD de requisitos, banners, unidades móviles, puntos fijos de donación y envío de notificaciones push.

---

## 2. ESTRUCTURA DEL PROYECTO

```
EasyLabAdmin/
├── index.html                     # Entry HTML (lang="es", fuente Inter, Leaflet CSS)
├── package.json                   # Dependencias y scripts
├── vite.config.ts                 # Vite + plugin React
├── tsconfig*.json                 # Config TypeScript (app + node)
├── eslint.config.js               # ESLint flat config
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.tsx                   # Entry point React
│   ├── index.css                  # Sistema de diseño global (624 líneas)
│   ├── App.css                    # Vacío (estilos en index.css)
│   ├── App.tsx                    # Router + Auth Guard
│   ├── api.ts                     # Axios instance + interceptores JWT
│   ├── context/
│   │   └── AuthContext.tsx        # Estado de autenticación
│   ├── components/
│   │   └── Shell.tsx              # Layout (sidebar + topbar)
│   └── pages/
│       ├── Login.tsx              # Login
│       ├── Dashboard.tsx          # Dashboard con estadísticas
│       ├── Requirements.tsx       # CRUD requisitos (página más compleja)
│       ├── Banners.tsx            # CRUD banners con subida de imagen
│       ├── Mobiles.tsx            # CRUD unidades móviles + mapa Leaflet
│       ├── DonationPoints.tsx     # CRUD puntos fijos + mapa Leaflet
│       └── Notifications.tsx      # Envío de notificaciones + historial
└── dist/                          # Build de producción
```

**Total:** 14 archivos fuente · 6 archivos de configuración · 4 assets

---

## 3. ARQUITECTURA Y RUTEO

### 3.1 Árbol de componentes

```
main.tsx → <StrictMode> → <App>
  └── <AuthProvider>
       └── <BrowserRouter>
            ├── /login            → Login (redirige a / si autenticado)
            ├── /                 → ProtectedRoute → Dashboard
            ├── /requirements     → ProtectedRoute → Requirements
            ├── /banners          → ProtectedRoute → Banners
            ├── /mobiles          → ProtectedRoute → Mobiles
            ├── /points           → ProtectedRoute → DonationPoints
            ├── /notifications    → ProtectedRoute → Notifications
            └── *                 → Redirige a /
```

### 3.2 Navegación (Shell)

Sidebar fijo con 6 ítems de navegación + botón de logout:

| Sección | Icono (lucide-react) | Ruta |
|---------|----------------------|------|
| Dashboard | `LayoutDashboard` | `/` |
| Requisitos | `ListChecks` | `/requirements` |
| Publicidad | `ImageIcon` | `/banners` |
| Móviles | `Bus` | `/mobiles` |
| Puntos Fijos | `MapPin` | `/points` |
| Mensajería | `Bell` | `/notifications` |

---

## 4. PÁGINAS Y COMPONENTES

### 4.1 Login (`Login.tsx` - 77 líneas)

| Aspecto | Detalle |
|---------|---------|
| Estado | `email`, `password`, `loading`, `error` |
| Lógica | Llama `login()` del AuthContext; muestra error en `.alert-error` |
| UI | Tarjeta centrada sobre fondo gradient oscuro |

### 4.2 Dashboard (`Dashboard.tsx` - 120 líneas)

| Aspecto | Detalle |
|---------|---------|
| Estado | `requirements[]`, `loading` |
| Lógica | GET `/requirements/admin` → calcula total, activos, inactivos, categorías |
| UI | 4 stat cards + grilla 2-columnas (acciones rápidas + últimos requisitos) |

### 4.3 Requirements (`Requirements.tsx` - 475 líneas) ★ Más compleja

| Aspecto | Detalle |
|---------|---------|
| Estado | `items[]`, `loading`, `search`, `filterCat`, `modalOpen`, `editing`, `deleting` |
| CRUD | POST crear, PATCH editar/toggle active, DELETE eliminar |
| Filtros | Búsqueda textual + filtro por categoría (cliente-side) |
| Características | Selector de 25 iconos Material, badges por categoría, toggle active optimista |
| Modal 1 | `RequirementModal` - formulario completo con validación |
| Modal 2 | `ConfirmDeleteModal` - confirmación de eliminación |

**Categorías:** `General`, `Salud`, `Mitos`, `Cuidados`

### 4.4 Banners (`Banners.tsx` - 190 líneas)

| Aspecto | Detalle |
|---------|---------|
| CRUD | POST con `FormData` (multipart), PATCH solo metadatos (JSON), DELETE |
| Upload | Input file con preview vía `URL.createObjectURL` |
| API | Las imágenes se sirven desde `http://localhost:3000/{imageUrl}` |

### 4.5 Mobiles (`Mobiles.tsx` - 242 líneas)

| Aspecto | Detalle |
|---------|---------|
| CRUD | POST/PATCH/DELETE sobre `/mobiles/units` |
| Mapa | Leaflet + OpenStreetMap + LocationPicker (arrastrar/marcar) |
| Coordenadas default | `[7.119, -73.122]` (Bucaramanga, Colombia) |
| Columnas | Nombre, placa, GPS ID, ubicación, horario, última actualización, estado |

### 4.6 DonationPoints (`DonationPoints.tsx` - 215 líneas)

| Aspecto | Detalle |
|---------|---------|
| CRUD | POST/PATCH/DELETE sobre `/points` |
| Filtro | Solo muestra `type === 'FIXED'` |
| Mapa | Mismo patrón Leaflet que Mobiles (LocationPicker duplicado) |
| Columnas | Nombre, dirección, coordenadas, teléfono, horario, estado |

### 4.7 Notifications (`Notifications.tsx` - 121 líneas)

| Aspecto | Detalle |
|---------|---------|
| Composer | Título + cuerpo + target (solo "ALL") + confirmación nativa |
| Envío | POST `/notifications/send` → alerta de éxito por 5 segundos |
| Historial | GET `/notifications/history` → lista scrollable con fecha, título, cuerpo |

---

## 5. SISTEMA DE DISEÑO (CSS)

### 5.1 Tokens de diseño (`index.css` - 624 líneas)

| Variable | Valor | Uso |
|----------|-------|-----|
| `--brand` | `#dc2626` | Color primario (rojo) |
| `--bg` | `#f8fafc` | Fondo de página |
| `--surface` | `#ffffff` | Fondos de tarjetas |
| `--text-1` | `#0f172a` | Texto principal |
| `--success` | `#10b981` | Verde éxito |
| `--warning` | `#f59e0b` | Ámbar advertencia |
| `--danger` | `#ef4444` | Rojo error |

### 5.2 Clases CSS por categoría

| Categoría | Clases |
|-----------|--------|
| Layout | `.layout`, `.sidebar`, `.main`, `.topbar`, `.content` |
| Tarjetas | `.card`, `.card-header`, `.card-body` |
| Botones | `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.btn-sm`, `.btn-icon` |
| Badges | `.badge`, `.badge-green`, `.badge-red`, `.badge-blue`, `.badge-amber`, `.badge-purple` |
| Tablas | `.table-wrap`, `table`, `th`, `td` |
| Formularios | `.form-group`, `.toggle`, `.toggle-slider` |
| Modal | `.modal-backdrop`, `.modal`, `.modal-header`, `.modal-body`, `.modal-footer` |
| Stats | `.stats-grid`, `.stat-card`, `.stat-label`, `.stat-value` |
| Alertas | `.alert`, `.alert-error`, `.alert-success` |
| Utilidades | `.spinner`, `.empty-state`, `.divider` |

### 5.3 Animaciones

`fadeIn`, `slideUp`, `spin` — aplicadas a modal, backdrop y spinner.

### 5.4 Tipografía

**Inter** (Google Fonts, pesos 300-900) con fallback `system-ui, sans-serif`.

---

## 6. FLUJO DE AUTENTICACIÓN

### 6.1 AuthContext

```
Inicialización:
  token ← localStorage.getItem('easylab_admin_token')

login(email, password):
  POST /auth/login → extrae token → localStorage.setItem() → setState()

logout():
  localStorage.removeItem('easylab_admin_token') → setState(null)

isAuthenticated:
  !!token
```

### 6.2 Protección de rutas

- `ProtectedRoute`: si no autenticado → `<Navigate to="/login" />`
- Login: si autenticado → `<Navigate to="/" />`
- Interceptor 401 en `api.ts`: limpia token → `window.location.href = '/login'`

### 6.3 Token

- Almacenado en `localStorage` como `easylab_admin_token`
- Enviado vía header `Authorization: Bearer <token>`
- Sin refresh token

---

## 7. PATRÓN DE CONSUMO DE API

### 7.1 Instancia Axios (`api.ts`)

```ts
const API_BASE_URL = 'http://localhost:3000'
const api = axios.create({ baseURL: API_BASE_URL })
// Request interceptor: adjunta Bearer token
// Response interceptor: en 401 → limpia y redirige a /login
```

### 7.2 Endpoints consumidos

| Método | Endpoint | Página |
|--------|----------|--------|
| POST | `/auth/login` | Login |
| GET | `/requirements/admin` | Dashboard, Requirements |
| POST/PATCH/DELETE | `/requirements[/:id]` | Requirements |
| GET | `/banners/admin` | Banners |
| POST | `/banners` (multipart) | Banners |
| PATCH/DELETE | `/banners/:id` | Banners |
| GET | `/mobiles/units` | Mobiles |
| POST/PATCH/DELETE | `/mobiles/units[/:id]` | Mobiles |
| GET | `/points/admin` | DonationPoints |
| POST/PATCH/DELETE | `/points[/:id]` | DonationPoints |
| GET | `/notifications/history` | Notifications |
| POST | `/notifications/send` | Notifications |

### 7.3 Patrón de extracción de datos

```ts
const data = response.data.data || response.data
```

Maneja tanto respuestas envueltas (`{ success, message, data }`) como arreglos directos.

---

## 8. DEPENDENCIAS

### Producción

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| react | ^19.2.5 | UI framework |
| react-dom | ^19.2.5 | Renderizado DOM |
| react-router-dom | ^7.14.2 | Enrutamiento SPA |
| axios | ^1.15.2 | Cliente HTTP |
| leaflet | ^1.9.4 | Mapas interactivos |
| react-leaflet | ^5.0.0 | Bindings React para Leaflet |
| lucide-react | ^1.8.0 | Librería de iconos |
| @types/leaflet | ^1.9.21 | Tipos TypeScript Leaflet |

### Desarrollo

| Paquete | Versión |
|---------|---------|
| vite | ^5.4.11 |
| @vitejs/plugin-react | ^4.3.4 |
| typescript | ~5.6.2 |
| eslint | ^9.21.0 |
| typescript-eslint | ^8.18.2 |

---

## 9. FLUJO DE DATOS (Patrón común)

```
Montaje del componente
  → useEffect([], []) → setLoading(true)
    → api.get('/endpoint')
      → response.data.data || response.data
      → setItems(Array.isArray(data) ? data : [])
    → catch: console.error (sin feedback al usuario)
    → finally: setLoading(false)
```

### CRUD

```
Abrir Modal → llenar formulario → Submit:
  Si editing → api.patch(`/resource/${id}`, payload)
  Si no      → api.post('/resource', payload)
  → load() para refrescar lista
  → setModalOpen(false)
```

Única actualización optimista: toggle active en Requirements (PATCH local inmediato).

---

## 10. MANEJO DE ERRORES

| Página | Manejo |
|--------|--------|
| Login | Captura error → muestra `.alert-error` |
| Requirements Modal | Captura error → muestra "Error al guardar" |
| Requirements Delete | Sin try/catch |
| Dashboard | Sin catch |
| Banners | Solo `console.error` |
| Mobiles | Solo `console.error` |
| DonationPoints | Sin catch |
| Notifications | Solo `console.error` |

**Sin:** Error boundary global · Sistema de toasts · Snackbars

---

## 11. HALLAZGOS Y OBSERVACIONES

### 11.1 Código duplicado

1. **`LocationPicker`** — idéntico en `Mobiles.tsx` y `DonationPoints.tsx`
2. **Leaflet default icon fix** — duplicado en ambos mapas
3. **Patrón de carga** (`useEffect → loading → fetch`) — repetido en las 6 páginas
4. **Extracción de datos** (`response.data.data || response.data`) — repetido en todas partes

### 11.2 Inconsistencias

1. **Banners PATCH** no soporta subida de archivos (solo metadatos JSON)
2. **Interceptor 401** remueve `easylab_admin_user` de localStorage, pero nunca se guarda esa key
3. **Sin AbortController** — peticiones pueden competir después del desmontaje
4. **`hero.png`** existe en assets pero no se referencia en ningún componente
5. **`icons.svg`** existe en public/ pero no se usa en el admin panel

### 11.3 Seguridad

1. Token JWT en `localStorage` (vulnerable a XSS)
2. `API_BASE_URL` hardcodeado a `http://localhost:3000`
3. Sin variables de entorno (`.env`)
4. Sin HTTPS forzado

### 11.4 Performance

1. Sin code splitting / lazy loading
2. Sin `React.memo` o `useMemo`
3. Sin `AbortController` para cancelación de peticiones

### 11.5 Accesibilidad

1. Modales con `role="dialog"` y `aria-modal="true"`
2. Inputs con `htmlFor` correctos
3. Botones icon-only sin `aria-label`
4. Indicadores de estado solo por color

---

## 12. CONFIGURACIÓN DEL PROYECTO

### Scripts npm

```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "eslint .",
  "preview": "vite preview"
}
```

### TypeScript

- Target: `ES2023`
- JSX: `react-jsx`
- Strict: `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
- `verbatimModuleSyntax: true`

### Vite

- Solo plugin React (`@vitejs/plugin-react`)
- Sin aliases · Sin proxy · Sin env vars

---

## 13. RESUMEN DE ARCHIVOS

| Archivo | Líneas | Tipo |
|---------|--------|------|
| `src/main.tsx` | 10 | Entry point |
| `src/App.tsx` | 63 | Router + Auth guard |
| `src/index.css` | 624 | Sistema de diseño global |
| `src/api.ts` | 26 | Capa HTTP (Axios) |
| `src/context/AuthContext.tsx` | 46 | Estado de autenticación |
| `src/components/Shell.tsx` | 76 | Layout shell |
| `src/pages/Login.tsx` | 77 | Login |
| `src/pages/Dashboard.tsx` | 120 | Dashboard |
| `src/pages/Requirements.tsx` | 475 | CRUD requisitos |
| `src/pages/Banners.tsx` | 190 | CRUD banners |
| `src/pages/Mobiles.tsx` | 242 | Unidades móviles |
| `src/pages/DonationPoints.tsx` | 215 | Puntos de donación |
| `src/pages/Notifications.tsx` | 121 | Notificaciones |
