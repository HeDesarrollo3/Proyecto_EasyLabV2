# Proyecto EasyLab v2

Monorepo de la plataforma EasyLab: aplicación móvil para pacientes, API backend y panel administrativo.

## Estructura

| Carpeta | Descripción | Inicio rápido |
|---------|-------------|----------------|
| [EasyLab-V2/](EasyLab-V2/) | App móvil (Expo 54) | `npm install && npx expo start` |
| [api-easylab-v2/](api-easylab-v2/) | API NestJS + SQL Server | `npm install && npm run start:dev` |
| [EasyLabAdmin/](EasyLabAdmin/) | Admin web (Vite) | `npm install && npm run dev` |
| [docs/](docs/) | Guías del equipo | [GUIA SDD / OpenSpec](docs/GUIA-SDD-OpenSpec-EasyLab.md) |

## Desarrollo local

1. Levantar SQL Server y configurar `.env` en `api-easylab-v2` (ver `.env.example`).
2. Iniciar API en `http://0.0.0.0:3000`.
3. Configurar `API_BASE_URL` en `EasyLab-V2/constants/Config.ts` con la IP LAN de tu PC.
4. Ejecutar Expo Go en el móvil (misma red Wi‑Fi).

