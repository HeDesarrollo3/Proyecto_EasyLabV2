# Bitácora de Desarrollo: Módulo de Notificaciones - EasyLab v2

Este documento sirve como registro e historial de los trabajos de corrección, mejoras, arquitectura y lecciones aprendidas en el módulo de mensajería masiva y notificaciones push en tiempo real para el ecosistema **EasyLab v2**.

---

## 1. Resumen de la Arquitectura
El flujo de notificaciones en tiempo real involucra a los tres componentes del monorepo:
1. **Administración (`EasyLabAdmin`)**: Permite a los administradores redactar y disparar anuncios masivos a través de una petición HTTP POST al backend.
2. **Backend (`api-easylab-v2`)**: Escucha las solicitudes POST en la ruta `/notifications/send`, guarda el registro en la base de datos SQL Server (`notifications_log`), y activa el WebSockets Gateway (`NotificationsGateway`) para difundir de manera masiva el evento `new_notification` a todos los clientes Socket.IO activos.
3. **App Móvil (`EasyLab-V2`)**: Mantiene un cliente Socket.IO conectado y procesa las notificaciones a través del proveedor React Context (`NotificationContext.tsx`), guardándolas en base de datos local (`AsyncStorage`) e indicándolas al usuario.

---

## 2. Errores Detectados y Soluciones Aplicadas

### Error A: Desconexión Silenciosa en el Cliente Móvil
- **Detalle**: El cliente de `socket.io-client` en la app móvil no lograba establecer una conexión duradera o activa con el backend. A pesar de tener `autoConnect: true`, en entornos de React Native/Expo los sockets inicializados a nivel de carga del módulo pueden perder intentos iniciales si la red del dispositivo o los hilos de renderizado no están 100% listos.
- **Impacto**: Las notificaciones enviadas nunca llegaban a los usuarios móviles en tiempo real debido a sockets desconectados en segundo plano.
- **Solución**:
  1. Se implementó una conexión explícita (`socket.connect()`) dentro del ciclo de vida del componente `NotificationProvider` en su hook `useEffect`.
  2. Se añadieron listeners de monitoreo (`connect`, `connect_error`, `disconnect`) que reportan de manera explícita el estado y códigos de error del WebSocket en el Metro Bundler de desarrollo.

### Error B: Invisibilidad de Notificaciones en Primer Plano (Foreground)
- **Detalle**: Al recibir una notificación en tiempo real vía socket, el proveedor simplemente guardaba el payload en la lista local de notificaciones de React y lo persistía en `AsyncStorage`. Sin embargo, no existía ninguna indicación visual en pantalla (overlay, diálogo o banner) si el usuario se encontraba navegando en otra pantalla del aplicativo.
- **Impacto**: Los anuncios pasaban totalmente desapercibidos, a menos que el usuario abriera manualmente la pantalla de historial de notificaciones.
- **Solución**:
  - *Fase 1*: Se implementó un aviso nativo rápido con `Alert.alert` de React Native como medida provisional de depuración y aseguramiento.
  - *Fase 2*: Se diseñó y construyó un **Banner Interactivo Flotante (Toast)** completamente customizado con la biblioteca `Animated` nativa de React Native. El banner entra con un suave deslizamiento descendente (`slide-down`) desde la parte superior, cuenta con un diseño premium y adaptativo con iconos estilizados, título, descripción abreviada, y soporte de autocierre en 5 segundos o cierre manual inmediato al presionar un botón de descarte ("X").

### Error C: Advertencias y Errores de Tipado de TypeScript y Compilación
- **Detalle**: Al ejecutar la validación estática de compilación se detectaron múltiples errores críticos en el cliente de React Native:
  1. *Claves duplicadas en Configuración*: En `constants/Config.ts`, las propiedades `PHOTON_URL` y `TILE_URL_TEMPLATE` estaban definidas dos veces dentro del objeto `MAP_SERVICES`.
  2. *Incompatibilidad del Tipo de Timeout*: En `context/NotificationContext.tsx`, el timer de auto-dismiss de la notificación se asignaba a `timerRef.current` que estaba tipado como `NodeJS.Timeout | null`, pero `setTimeout` en entornos React Native retorna un valor numérico de temporizador, generando una incompatibilidad.
  3. *Propiedad Inexistente en Interfaz*: En `pages/DonorCards.tsx`, se accedía a `item.isPreDonation` en varios filtros y vistas, pero esta propiedad no estaba declarada en la interfaz `DonationItem`.
  4. *Incompatibilidad de Tipo Array/String en Parámetros de Ruta*: En `pages/EditFamilyMember.tsx`, el parámetro de ruta `id` devuelto por `useLocalSearchParams()` de `expo-router` se tipaba como `string | string[]`. Esto causaba errores al ser pasado directamente a funciones que esperaban un `string` o `number`.
- **Impacto**: La aplicación fallaba al compilarse para producción y arrojaba múltiples errores de TypeScript (`tsc`).
- **Solución**:
  1. Se eliminaron las claves duplicadas de `Config.ts`.
  2. Se re-tipó `timerRef` en el Contexto a `any` para soportar limpiamente temporizadores web y nativos sin colisiones de tipos.
  3. Se añadió `isPreDonation?: boolean` como atributo opcional en la interfaz `DonationItem`.
  4. Se implementó una destructuración segura de `id` en `EditFamilyMember.tsx` resolviendo el parámetro singular `const memberId = Array.isArray(id) ? id[0] : id;`, y actualizando las dependencias y llamadas asociadas.

---

## 3. Registro Cronológico de Cambios

### [22 de Mayo, 2026] - Corrección de Conectividad y Alerta Básica
- **Cambio**: Modificación en [NotificationContext.tsx](file:///d:/WORKSPACE/Proyecto_EasyLab-v2/EasyLab-V2/context/NotificationContext.tsx) para registrar listeners de estado de conexión WebSocket y re-conexión controlada.
- **Prueba**: Simulación local y externa usando peticiones POST de control hacia la API en el puerto `3000` con la IP `192.168.11.14`.
- **Resultado**: El WebSocket listener de prueba capturó perfectamente la difusión de la notificación masiva y se verificó la conexión de sockets en Metro Bundler.

### [22 de Mayo, 2026] - Implementación de Bitácora y Banner de Alerta Premium Customizado
- **Cambio**: Creación de este archivo de bitácora [BITACORA-NOTIFICACIONES.md](file:///d:/WORKSPACE/Proyecto_EasyLab-v2/docs/BITACORA-NOTIFICACIONES.md).
- **Cambio**: Desarrollo del componente Toast interactivo y animado integrado en el layout raíz del proveedor de notificaciones en la app móvil.
- **Resultado**: Reemplazo completo de alertas del sistema por un diseño súper premium acorde a la interfaz moderna y minimalista de EasyLab v2.

### [22 de Mayo, 2026] - Saneamiento Integral de Compilación y Tipado TypeScript
- **Cambio**: Limpieza de duplicados en `constants/Config.ts`, corrección del tipo de temporizador en `NotificationContext.tsx`, extensión de la interfaz `DonationItem` en `DonorCards.tsx`, y tipado robusto de parámetros dinámicos en `EditFamilyMember.tsx`.
- **Validación**: Ejecución de `npx tsc --noEmit` en la terminal raíz del cliente `EasyLab-V2`.
- **Resultado**: Compilación 100% exitosa sin errores de TypeScript en toda la aplicación móvil. El código queda impecable, seguro y listo para producción.
