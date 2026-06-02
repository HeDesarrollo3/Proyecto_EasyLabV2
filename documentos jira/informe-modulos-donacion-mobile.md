# MÓDULOS DE VISUALIZACIÓN DE DONACIÓN — EasyLab-V2 (App Móvil)

**Fecha:** 26/05/2026
**Framework:** Expo SDK 54 · React Native 0.81 · expo-router v6
**Estilo:** NativeWind (Tailwind CSS)
**Ubicación:** `EasyLab-V2/`

---

## 1. ARQUITECTURA DE NAVEGACIÓN (Donación)

```
Home (/home)
  │
  └─ "Banco de Sangre"
       ├── "Donacion"    ──► /cards                 ──► DonorCards
       │                        ├── Tap item        ──► /donation-detail/[id]  ──► DonationDetail
       │                        └── "Requisitos"    ──► /donation-requirements ──► BloodDonationRequirements
       │
       ├── "Puntos"      ──► /map                   ──► DonationPoints
       │                        └── "COMO LLEGAR"   ──► Native Maps
       │
       └── "Requisitos"  ──► /donation-requirements ──► BloodDonationRequirements
                                └── "Ver Puntos"    ──► /map
```

---

## 2. MÓDULO: DonorCards — Panel Principal de Donación

**Ruta:** `/cards`
**Archivo:** `pages/DonorCards.tsx` (440 líneas)

### 2.1 Propósito
Pantalla principal de donación que muestra el historial completo del donante, su grupo sanguíneo, próxima fecha elegible, y permite acceder al detalle de cada donación.

### 2.2 Flujo de Carga de Datos (Tharsis)

```
┌─────────────────────────────────────────────────────────────────┐
│                        DonorCards                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Obtener datos del usuario desde AuthContext                  │
│     { identification: "12345678", identificationType: "CC",     │
│       gender: "M" | "F" }                                       │
│                                                                  │
│  2. POST /tharsis/poblador                                      │
│     Body: { idtipodocumento: "CC", numerodocumento: "12345678" }│
│     → Extrae idpoblador de la respuesta                         │
│                                                                  │
│  3. POST /tharsis/poblador-detalle                              │
│     Body: { idpoblador: 12345 }                                  │
│     → Obtiene ABO + Rh                                          │
│                                                                  │
│  4. POST /tharsis/donaciones                                    │
│     Body: { idpoblador: 12345 }                                  │
│     → Lista de donaciones exitosas                              │
│                                                                  │
│  5. POST /tharsis/predonaciones                                 │
│     Body: { idpoblador: 12345, pagina: 1, registros: 10 }       │
│     → Lista de donaciones rechazadas                            │
│                                                                  │
│  6. Combinar + ordenar por fecha descendente                    │
│  7. Calcular próxima fecha elegible                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 Interfaces de Datos

```typescript
interface DonationItem {
    id: string;
    date: string;
    type: string;
    location: string;
    icon: string;
    color: string;
    status: 'Exitosa' | 'Rechazada';
    observation?: string;
    rawDate: Date;
    isPreDonation?: boolean;
}
```

### 2.4 Estado Local

| Variable | Tipo | Propósito |
|----------|------|-----------|
| `isLoading` | boolean | Control de carga inicial |
| `donationHistory` | DonationItem[] | Historial combinado de donaciones |
| `nextDonationDate` | string | Próxima fecha elegible calculada |
| `bloodType` | string | Grupo sanguíneo (ej: "A+", "O-") |
| `expandedCategory` | string | Categoría expandida en la lista |
| `showInviteFeedback` | boolean | Feedback visual de invitación |
| `donorInfo` | object | Info del donante para pasar a detalle |

### 2.5 Lógica de Cálculo de Próxima Donación

```typescript
if (tipoExtraccion contiene "PLAQUETAS" o "AFERESIS")
  → 15 días
else if (gender === 'M')
  → 3 meses
else
  → 4 meses
```

### 2.6 UI

- **Header:** "Donante de Vida" + "EasyLab Oficial"
- **Banner rojo:** "Salva Vidas con Amigos" → Native Share
- **Card calendario:** Próxima fecha de donación
- **Badge sangre:** Grupo sanguíneo (A+, O-, etc.)
- **Lista expandible por categorías:** Sangre Total, Eritroaféresis
- **Item de donación:** Fecha + tipo + ubicación + navegación a detalle
- **Botón inferior:** "Revisar Requisitos"

---

## 3. MÓDULO: DonationDetail — Detalle de Donación + Certificado PDF

**Ruta:** `/donation-detail/[id]`
**Archivo:** `pages/DonationDetail.tsx` (244 líneas)

### 3.1 Propósito
Muestra el detalle de una donación individual y permite descargar el certificado PDF.

### 3.2 Parámetros de Entrada (URL params)

```typescript
const { id, data } = useLocalSearchParams();
// data es JSON.stringify({
//   id, date, type, location, status, observation, isPreDonation, donorInfo
// })
```

### 3.3 Flujo de Descarga de Certificado

```
Usuario presiona "Certificado de Donacion"
  │
  ▼
POST {API_BASE_URL}/certificates/donation
Body: {
  donorInfo: { ... },
  donationInfo: { fecha: "...", id: "..." },
  type: "clasico" | "oro" | "hemoclasificacion"
}
  │
  ▼ (respuesta: blob PDF)
FileSystem.writeAsStringAsync(
  FileSystem.documentDirectory + "certificado_donacion_${id}.pdf",
  blobEnBase64,
  { encoding: FileSystem.EncodingType.Base64 }
)
  │
  ▼
Sharing.shareAsync(fileUri, { mimeType: 'application/pdf' })
  │
  ▼
Abre diálogo nativo de compartir/guardar PDF
```

### 3.4 Tipos de Certificado

| Tipo | Condición |
|------|-----------|
| `clasico` | Default |
| `oro` | Si `donationType` contiene "oro" |
| `hemoclasificacion` | Si `donationType` contiene "hemoclasifica" |

### 3.5 UI

- **Header:** "Detalle Aporte" o "Detalle Rechazo"
- **Card referencia:** #ID, icono, fecha, ubicación, tipo, badge estado
- **Donación rechazada:** Muestra "Motivo de Rechazo" con observación
- **Donación exitosa:** Muestra "Análisis del Donante" (volumen, hemoglobina, observaciones)
- **Botón rojo:** "Certificado de Donación" (solo exitosas)
- **Botón secundario:** "Compartir en Redes Sociales"
- **Modal overlay:** "Preparando Certificado... Firmando digitalmente..."

---

## 4. MÓDULO: DonationPoints — Mapa de Puntos de Donación

**Ruta:** `/map`
**Archivo:** `pages/DonationPoints.tsx` (343 líneas)

### 4.1 Propósito
Mapa interactivo con todos los puntos de donación (fijos y móviles).

### 4.2 API

```
GET {API_BASE_URL}/points/map
→ Array de DonationPoint[]
```

### 4.3 Interfaz de Datos

```typescript
interface DonationPoint {
    id: string | number;
    name: string;
    address: string;
    phone?: string;
    hours: string;
    status: 'Abierto' | 'Cerrado';
    latitude: number;
    longitude: number;
    type: 'FIXED' | 'MOBILE';
    isActive?: boolean;
}
```

### 4.4 UI

- **Mapa:** Google Maps (react-native-maps) con OpenStreetMap overlay
- **Marcadores:**
  - 📍 Rojo → Puntos fijos
  - 🚌 Azul → Unidades móviles
- **Callout:** Nombre + dirección al tap
- **Bottom sheet modal:** Al seleccionar un punto:
  - Nombre + dirección
  - Teléfono (tappable → `tel:`)
  - Horarios (multi-línea)
  - Botón "CÓMO LLEGAR" → abre Google Maps/Apple Maps

### 4.5 Navegación a Maps

```typescript
// iOS
const url = `maps:0,0?q=${nombre}@${lat},${lng}`;
// Android
const url = `geo:0,0?q=${lat},${lng}(${nombre})`;
Linking.openURL(url);
```

---

## 5. MÓDULO: BloodDonationRequirements — Requisitos de Donación

**Ruta:** `/donation-requirements`
**Archivo:** `pages/BloodDonationRequirements.tsx` (261 líneas)

### 5.1 Propósito
Lista de requisitos para donar sangre, organizados por categorías.

### 5.2 API

```
GET {API_BASE_URL}/requirements
→ Array de Requirement[]
```

### 5.3 Interfaz de Datos

```typescript
interface Requirement {
    id: number;
    title: string;
    subtitle: string;
    icon: string;
    category: string;   // General | Salud | Mitos | Cuidados
    order: number;
    isActive: boolean;
}
```

### 5.4 Filtros

| Filtro | Tipo | Comportamiento |
|--------|------|----------------|
| Categoría | Chips horizontales | `General`, `Salud`, `Mitos`, `Cuidados` |
| Búsqueda | TextInput | Filtra por `title` + `subtitle` dentro de la categoría seleccionada |

### 5.5 UI

- **Header:** "Donación" + "Requisitos" + botón perfil
- **Search bar** con icono de lupa
- **Chips de categoría:** scroll horizontal (activo: rojo, inactivo: gris)
- **Card informativa** (solo en General): Proceso de 3 pasos (Documento → Encuesta → Extracción)
- **Lista de requisitos:** Icono + título + subtítulo
- **Pull-to-refresh**
- **Botón:** "Ver Puntos de Donación" → /map

---

## 6. MÓDULO: DonorCardSelector — Credencial Digital (Placeholder)

**Ruta:** `/donor-card-selector`
**Archivo:** `pages/DonorCardSelector.tsx` (146 líneas)

### 6.1 Estado Actual
**Módulo placeholder** — la generación de PDF es simulada con `setTimeout` de 2 segundos. No conecta con ningún endpoint real.

### 6.2 UI

- **Dos tarjetas seleccionables:**
  1. "Donante de Plaquetas" (naranja) → aferesis
  2. "Donante de Sangre" (rojo) → sangre total
- Cada una con icono + descripción + indicador de disponibilidad PDF
- **Modal:** "Generando PDF..." con spinner
- **Toast:** "Documento Guardado"

---

## 7. HOME — Punto de Entrada a Donación

**Archivo:** `pages/Home.tsx` (365 líneas)

### 7.1 Sección "Banco de Sangre"

```typescript
const bloodBankServices = [
    { label: 'Donacion',   icon: 'volunteer-activism', color: 'pink', path: '/cards' },
    { label: 'Puntos',     icon: 'map',                color: 'red', path: '/map' },
    { label: 'Requisitos', icon: 'rule',               color: 'rose', path: '/donation-requirements' },
];
```

Tres botones de acceso directo a los módulos de donación.

### 7.2 Banner de Campaña (fallback)

Cuando la API de banners falla, se muestra un banner estático de donación:
```
"Donacion de Sangre: Salva 3 Vidas" — Campaña Social
```

---

## 8. CONSUMO DE API — Resumen General

| Módulo | Endpoint | Método | Auth | Frecuencia |
|--------|----------|--------|------|------------|
| DonorCards | `/tharsis/poblador` | POST | No | Cada vez que se monta el componente |
| DonorCards | `/tharsis/poblador-detalle` | POST | No | Cada vez que se monta el componente |
| DonorCards | `/tharsis/donaciones` | POST | No | Cada vez que se monta el componente |
| DonorCards | `/tharsis/predonaciones` | POST | No | Cada vez que se monta el componente |
| DonationDetail | `/certificates/donation` | POST | No | Bajo demanda (click en certificado) |
| DonationPoints | `/points/map` | GET | No | Cada vez que se monta el componente |
| BloodDonationReq | `/requirements` | GET | No | Cada vez que se monta el componente |
| Home | `/banners` | GET | No | Cada vez que se monta el componente |

---

## 9. DIAGRAMA DE FLUJO COMPLETO (App → API → Tharsis)

```
┌──────────────────────────────────────────────────────────────────────┐
│                     EasyLab-V2 (App Móvil)                           │
│                                                                      │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐  │
│  │  DonorCards   │   │ DonationDetail│   │   DonationPoints        │  │
│  │  (Historial)  │   │ (Certificado) │   │   (Mapa)               │  │
│  └──────┬───────┘   └──────┬───────┘   └────────┬────────────────┘  │
│         │                  │                     │                    │
│         │ POST             │ POST                │ GET                │
└─────────┼──────────────────┼─────────────────────┼────────────────────┘
          │                  │                     │
          ▼                  ▼                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    API EasyLab (NestJS)                              │
│                                                                      │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐  │
│  │ TharsisService│   │ Certificates  │   │   PointsService        │  │
│  │ (Proxy)      │   │ (PDF)        │   │   (BD local)           │  │
│  └──────┬───────┘   └──────┬───────┘   └─────────────────────────┘  │
│         │                  │                                          │
└─────────┼──────────────────┼──────────────────────────────────────────┘
          │                  │
          ▼                  ▼
┌──────────────────┐  ┌──────────────────┐
│  Tharsis (externo)│  │  PDFKit          │
│  Banco de Sangre  │  │  (generación)    │
│  172.16.2.17      │  │  templates/      │
└──────────────────┘  └──────────────────┘
```

---

## 10. OBSERVACIONES TÉCNICAS

1. **Sin autenticación en Tharsis:** Los endpoints de Tharsis se llaman sin token JWT, solo con datos de identificación del usuario.

2. **Datos pasados por URL:** El objeto completo de donación viaja como JSON stringify en query params — posible límite de longitud.

3. **Cálculo de fecha cliente-side:** La próxima fecha elegible se calcula localmente (3M hombres / 4M mujeres / 15D plaquetas), no viene de la API.

4. **DonorCardSelector placeholder:** La generación de credenciales digitales está simulada, no implementada.

5. **Sin caché:** Cada vez que se monta DonorCards se hacen 4 llamadas a Tharsis (poblador, detalle, donaciones, predonaciones) sin almacenamiento local.

6. **Mapeo de grupo sanguíneo:** Tharsis devuelve '0' para grupo O, se mapea a 'O' en el cliente.

7. **Estado 100% local:** No hay contexto global compartido para datos de donación — cada pantalla obtiene sus datos de forma independiente.
