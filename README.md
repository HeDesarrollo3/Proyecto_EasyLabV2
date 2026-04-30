# EasyLab 2.0 - Aplicación Móvil

Bienvenido al repositorio de la aplicación móvil EasyLab 2.0. Este proyecto está construido con **Expo SDK 54**, **React Native** y **NativeWind** (Tailwind CSS).

## 🛠 Requisitos Previos

- **Node.js (LTS)**: Versión 20 o superior recomendada.
- **Git**: Para clonar y gestionar el repositorio.
- **Expo Go**: Descárgalo en tu dispositivo móvil para previsualizar la app sin cables.

## 🚀 Instalación y Configuración Paso a Paso

1. **Clonar e Instalar**:
   ```bash
   git clone https://github.com/DiegoVergel/EasyLab-V2.git
   cd EasyLab-V2
   npm install
   ```

2. **Configurar el Backend (API)**:
   La aplicación se comunica con un backend NestJS. Debes configurar la IP de red local donde corre tu backend para que el dispositivo móvil pueda alcanzarlo.
   - Abre `constants/Config.ts`.
   - Localiza la constante `API_BASE_URL`.
   - Cambia la IP por la tuya (Ejemplo: `http://192.168.1.15:3000`).

3. **Iniciar Servidor de Desarrollo**:
   ```bash
   npx expo start
   ```

## 📱 Cómo Probar

1. Una vez ejecutado el comando anterior, verás un código QR en la terminal.
2. Abre la app **Expo Go** en tu celular.
3. Escanea el código QR (en Android desde la app, en iOS desde la cámara).
4. **Nota**: Tu celular y tu computadora deben estar conectados a la **misma red Wi-Fi**.

## 💡 Comandos Útiles

- `npx expo start -c`: Limpia el caché antes de iniciar.
- `npx tsc --noEmit`: Verifica errores de TypeScript en todo el proyecto.
- `npm run android`: Ejecuta en un emulador Android (si tienes Android Studio configurado).
- `npm run ios`: Ejecuta en un simulador iOS (solo en macOS).
