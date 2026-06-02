# EasyLab 2.0 - Aplicación Móvil

Bienvenido al repositorio de la aplicación móvil EasyLab 2.0. Este proyecto está construido con **Expo SDK 54**, **React Native** y **NativeWind** (Tailwind CSS).

## Requisitos previos

- **Node.js (LTS)**: Versión 20 o superior recomendada.
- **Git**: Para clonar y gestionar el repositorio.
- **Expo Go**: Descárgalo en tu dispositivo móvil para previsualizar la app sin cables.

## Instalación y configuración

1. **Clonar e instalar** (desde la raíz del monorepo o esta carpeta):

   ```bash
   cd EasyLab-V2
   npm install
   ```

2. **Configurar el backend (API)**:

   La aplicación se comunica con el backend NestJS en `api-easylab-v2`. Debes configurar la IP de red local donde corre tu API para que el dispositivo móvil pueda alcanzarlo.

   - Abre `constants/Config.ts`.
   - Localiza `API_BASE_URL`.
   - Cambia la IP por la tuya (ejemplo: `http://192.168.1.15:3000`).

3. **Iniciar servidor de desarrollo**:

   ```bash
   npx expo start
   ```

## Cómo probar

1. Ejecuta `npx expo start` y verás un código QR en la terminal.
2. Abre **Expo Go** en tu celular.
3. Escanea el código QR (Android desde la app; iOS desde la cámara).
4. Tu celular y tu computadora deben estar en la **misma red Wi‑Fi**.

## Comandos útiles

- `npx expo start -c` — Limpia caché antes de iniciar.
- `npx tsc --noEmit` — Verifica TypeScript.
- `npm run android` — Emulador Android.
- `npm run ios` — Simulador iOS (solo macOS).

## Monorepo

Este proyecto forma parte de **Proyecto_EasyLab-v2**:

| Carpeta | Descripción |
|---------|-------------|
| `EasyLab-V2/` | App móvil (esta carpeta) |
| `api-easylab-v2/` | API NestJS |
| `EasyLabAdmin/` | Panel administrativo |
| `docs/` | Guías del equipo, incl. SDD/OpenSpec |

## Especificaciones (OpenSpec)

Los requisitos de autenticación y API están en `openspec/specs/`. Ver `docs/GUIA-SDD-OpenSpec-EasyLab.md` para el flujo de trabajo con `/opsx:propose` en Cursor.
