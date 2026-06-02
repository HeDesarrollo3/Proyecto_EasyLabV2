# Análisis del Proyecto EasyLab v2

---

## 1. BACKEND — `api-easylab-v2/`

| Aspecto | Detalle |
|---|---|
| **Framework** | NestJS v11 + TypeScript |
| **Base de datos** | SQL Server (mssql) — BD: `SolicitudesVirtuales` |
| **ORM** | TypeORM (solo como conector, las operaciones son vía Stored Procedures) |
| **Autenticación** | Passport + JWT + bcrypt |
| **Tiempo real** | Socket.IO (WebSockets) |
| **Email** | Nodemailer (SMTP Gmail) |
| **PDF** | PDFKit |
| **Imágenes** | Sharp (procesamiento) + Multer (upload) |
| **Puerto** | 3000 |

### Módulos y Endpoints

| Módulo | Ruta | Endpoints |
|---|---|---|
| `App` | `GET /` | Health check |
| `auth/` | `POST /auth/register, /login, /verify-email, /resend-verification, /forgot-password, /reset-password, /verify-reset-code, /change-password` | Registro, inicio sesión, verificación email, recuperación contraseña |
| `patients/` | (JWT) `POST /patients/profile-data, PATCH /update-profile, CRUD /family` | Perfil paciente, gestión de familiares |
| `tharsis/` | `POST /tharsis/login, /poblador, /poblador-detalle, /predonaciones, /donaciones` | Integración con API Tharsis (sistema legado) |
| `certificates/` | `POST /certificates/donation` | Generación de PDF certificado de donación |
| `banners/` | (público) `GET /banners`; (JWT) `GET /banners/admin, POST, PATCH :id, DELETE :id` | CRUD de banners + upload imagen con Sharp |
| `mobiles/` | (público) `GET /mobiles`; (JWT) `GET /mobiles/units, POST, PATCH :id, DELETE :id, PATCH /location/:id` | Gestión de unidades móviles |
| `points/` | (público) `GET /points/map`; (JWT) `GET /points/admin, POST, PATCH :id, DELETE :id` | Puntos de donación fijos/móviles |
| `notifications/` | (público) `GET /notifications/history`; (JWT) `POST /notifications/send` | Historial y envío masivo de notificaciones vía Socket.IO |
| `requirements/` | (público) `GET /requirements`; (JWT) `GET /requirements/admin, POST, PATCH :id, DELETE :id` | Gestión de requisitos para donación |
| `mail/` | Servicio interno | Envío de correos (verificación, recuperación) |
| `common/` | Filters + Interceptors | Manejo unificado de respuestas y errores |

### Base de datos

SQL Server con Stored Procedures:
- `SP_AUTH_GET_PATIENT_BY_EMAIL`
- `INSERT_PATIENT_NEW`
- `SP_AUTH_GET_PATIENT_ID_BY_IDENTIFICATION`
- `SP_AUTH_MANAGE_VERIFICATION_CODE`
- `SP_AUTH_SET_PATIENT_STATE`
- `SP_AUTH_UPDATE_PASSWORD`
- `SP_AUTH_GET_ACTIVE_CODE`
- `SP_AUTH_MANAGE_ATTEMPTS`

---

## 2. APP MÓVIL — `EasyLab-V2/`

| Aspecto | Detalle |
|---|---|
| **Framework** | React Native v0.81 + Expo SDK 54 + Expo Router |
| **Lenguaje** | TypeScript |
| **Estilos** | NativeWind (TailwindCSS para RN) |
| **Navegación** | Expo Router (file-based) |
| **Mapas** | react-native-maps + OpenStreetMap tiles |
| **Almacenamiento local** | AsyncStorage + expo-secure-store |
| **Biometría** | expo-local-authentication |
| **Tiempo real** | socket.io-client |
| **API URL** | `http://192.168.11.14:3000` (configurable en `constants/Config.ts`) |

### Estructura de pantallas (App Router)

```
app/
├── _layout.tsx              Layout raíz con AuthProvider, NotificationProvider, ServiceProvider
├── index.tsx                Splash / pantalla inicial
├── (tabs)/                  Navegación inferior
│   ├── _layout.tsx
│   ├── home.tsx
│   ├── history.tsx
│   ├── profile.tsx
│   └── support.tsx
├── (auth)/                  Flujo de autenticación
│   ├── _layout.tsx
│   ├── login.tsx
│   ├── register-1.tsx
│   ├── register-2.tsx
│   ├── register-3.tsx
│   ├── register-success.tsx
│   ├── verify-email.tsx
│   ├── recover-1.tsx
│   ├── recover-2.tsx
│   ├── recover-3.tsx
│   └── recover-success.tsx
├── new-order-1.tsx
├── new-order-2.tsx
├── order-success.tsx
├── order-detail/
├── home-service-detail/
├── home-service-history.tsx
├── donation-detail/
├── notifications.tsx
├── lab-sedes.tsx
├── map.tsx
├── cards.tsx
├── donor-card-selector.tsx
├── family.tsx
├── add-family-1.tsx
├── add-family-2.tsx
├── add-family-3.tsx
├── edit-family/
├── guide.tsx
├── satisfaction-survey/
├── reprogram-home-service/
├── about.tsx
├── change-password.tsx
├── edit-profile.tsx
├── donation-requirements.tsx
```

### Módulos funcionales

- Autenticación (login, registro multi-paso, verificación email, recuperación contraseña, biometría)
- Órdenes de servicio a domicilio (nueva orden, historial, detalle, reprogramar)
- Puntos de donación (mapa con puntos fijos y unidades móviles)
- Grupo familiar (CRUD de familiares)
- Notificaciones en tiempo real (Socket.IO)
- Certificados de donación (PDF)
- Encuesta de satisfacción
- Donación de sangre (requisitos, puntos, tarjetas de donante)

### Pages (versión alternativa standalone)

```
pages/
├── Login.tsx, Home.tsx, Profile.tsx, Support.tsx
├── RegisterStep1.tsx, RegisterStep2.tsx, RegisterStep3.tsx, RegisterSuccess.tsx
├── VerifyEmail.tsx
├── PasswordRecoveryStep1.tsx, Step2.tsx, Step3.tsx, Success.tsx
├── NewOrderStep1.tsx, NewOrderStep2.tsx, OrderSuccess.tsx, OrderDetail.tsx, OrderHistory.tsx
├── HomeServiceDetail.tsx, HomeServiceHistory.tsx, ReprogramHomeService.tsx
├── DonationPoints.tsx, DonationDetail.tsx, BloodDonationRequirements.tsx
├── DonorCards.tsx, DonorCardSelector.tsx
├── FamilyGroup.tsx, AddFamilyStep1/2/3.tsx, EditFamilyMember.tsx, EditProfile.tsx
├── Notifications.tsx, SatisfactionSurvey.tsx, PreparationGuide.tsx
├── LaboratorySedes.tsx, AboutUs.tsx, ChangePassword.tsx
```

### Contextos

- `AuthContext.tsx` — Manejo de sesión, registro, biometría, recuperación
- `ServiceContext.tsx` — Órdenes de servicio (mock data local)
- `NotificationContext.tsx` — Notificaciones push

---

## 3. WEB ADMIN — `EasyLabAdmin/`

| Aspecto | Detalle |
|---|---|
| **Framework** | React v19 + TypeScript + Vite |
| **Enrutado** | react-router-dom v7 |
| **HTTP Client** | Axios |
| **UI/Icons** | Lucide React |
| **Mapas** | Leaflet + react-leaflet |
| **API URL** | `http://localhost:3000` (configurable en `src/api.ts`) |

### Rutas y páginas

| Ruta | Componente | Descripción |
|---|---|---|
| `/login` | `Login.tsx` | Inicio de sesión admin |
| `/` | `Dashboard.tsx` | Dashboard con stats de requisitos |
| `/requirements` | `Requirements.tsx` | CRUD de requisitos de donación |
| `/banners` | `Banners.tsx` | CRUD de banners publicitarios |
| `/mobiles` | `Mobiles.tsx` | Gestión de unidades móviles |
| `/points` | `DonationPoints.tsx` | Puntos de donación (fijos y móviles) |
| `/notifications` | `Notifications.tsx` | Historial y envío de notificaciones |

### Componentes compartidos

- `Shell.tsx` — Layout con barra lateral/navegación
- `AuthContext.tsx` — Contexto de autenticación con JWT

---

## 4. DIAGRAMA DE ARQUITECTURA

```
┌─────────────────────────────────────────────────────────────────┐
│                     SQL Server (SolicitudesVirtuales)            │
│                         Stored Procedures                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                   api-easylab-v2  (NestJS :3000)                 │
│  ┌──────┐ ┌─────────┐ ┌──────┐ ┌──────┐ ┌──────────────┐      │
│  │Auth  │ │Patients │ │Tharsis│ │Banners│ │Notifications │      │
│  │Module│ │ Module  │ │Module │ │Module │ │   + Socket   │      │
│  └──────┘ └─────────┘ └──────┘ └──────┘ └──────────────┘      │
│  ┌──────┐ ┌────────┐ ┌────────┐ ┌──────┐ ┌────────────┐      │
│  │Points│ │Mobiles │ │Req'ts  │ │Cert  │ │   Mail     │      │
│  └──────┘ └────────┘ └────────┘ └──────┘ └────────────┘      │
└────┬─────────────────┬──────────────────┬──────────────────────┘
     │                 │                  │
     │ HTTP/REST       │ HTTP/REST        │ Socket.IO
     │ JWT Auth        │ JWT Auth         │ (notificaciones)
┌────▼────────────┐ ┌─▼──────────────┐ ┌─▼──────────────┐
│ EasyLab-V2      │ │ EasyLabAdmin   │ │  Tiempo Real   │
│ (React Native   │ │ (React + Vite) │ │  (WebSockets)  │
│  + Expo)        │ │  Web Admin     │ │                │
│                 │ │                │ │                │
│ App Móvil       │ │ Panel Admin    │ │ Notificaciones │
│ Pacientes       │ │ CRUDs          │ │ push/broadcast │
└─────────────────┘ └────────────────┘ └────────────────┘

                    Integración Externa:
                    ┌──────────────────┐
                    │ Tharsis API      │
                    │ (SOAP/REST)      │
                    │ Donantes sangre  │
                    └──────────────────┘
```

---

## 5. FLUJO DE DATOS

1. **App Móvil** → llama a `api-easylab-v2` (REST + JWT) para auth, perfil, órdenes, puntos de donación, requisitos, banners
2. **Web Admin** → llama a la misma API para gestionar banners, requisitos, puntos, móviles, notificaciones
3. **WebSockets** → Notificaciones en tiempo real a la app móvil (Socket.IO)
4. **Tharsis** → API externa para datos históricos de donantes (integración desde el backend)
5. **Base de datos** → SQL Server con SP, el backend nunca usa queries directas (solo `EXEC` SPs)

---

## 6. TECNOLOGÍAS POR CAPA

| Capa | Tecnologías |
|---|---|
| **Backend** | NestJS, TypeScript, TypeORM, Passport, JWT, bcrypt, Socket.IO, Nodemailer, PDFKit, Sharp, Multer |
| **App Móvil** | React Native, Expo SDK 54, Expo Router, NativeWind, react-native-maps, socket.io-client, AsyncStorage, SecureStore |
| **Web Admin** | React 19, Vite, TypeScript, react-router-dom 7, Axios, Leaflet, Lucide React |
| **Base de datos** | SQL Server (MSSQL) |
| **Integración externa** | Tharsis API (gestión donantes) |
