# Cómo usar OpenSpec en Cursor (EasyLab)

## 1. Reiniciar Cursor

Los comandos `/opsx:*` se instalan en `.cursor/commands/` al ejecutar `openspec init`.

1. Cierra Cursor por completo (no solo la ventana del proyecto).
2. Vuelve a abrir la carpeta `Proyecto_EasyLab-v2`.
3. Abre el chat de **Agent** (no Ask) y escribe `/` — deberías ver:
   - `/opsx:propose`
   - `/opsx:apply`
   - `/opsx:archive`
   - `/opsx:explore`

Si no aparecen, escribe manualmente el nombre del comando (ej. `opsx-propose` según el archivo en `.cursor/commands/`).

## 2. Archivar el change `bootstrap-auth-specs`

Archivar mueve `openspec/changes/bootstrap-auth-specs/` a `openspec/changes/archive/2026-05-22-bootstrap-auth-specs/` y consolida specs si hay deltas.

### Opción A — En Cursor (recomendado)

En el chat del Agent escribe:

```text
/opsx:archive bootstrap-auth-specs
```

El asistente te preguntará si hay tareas incompletas o si quieres sincronizar deltas. Puedes confirmar; las specs principales ya están en `openspec/specs/`.

### Opción B — Terminal

```powershell
cd D:\WORKSPACE\Proyecto_EasyLab-v2
openspec list
# Si existe subcomando archive, úsalo; si no, mueve la carpeta manualmente:
Move-Item openspec\changes\bootstrap-auth-specs openspec\changes\archive\2026-05-22-bootstrap-auth-specs
```

## 3. Nuevo change: wire-up móvil (ya implementado en código)

Si quieres documentar lo implementado como change formal:

```text
/opsx:propose "Conectar AuthContext móvil a endpoints auth y endpoint resend-verification"
```

Luego revisa `openspec/changes/<nombre>/proposal.md` y `tasks.md`, y ejecuta:

```text
/opsx:apply
```

Para este repo, el wire-up ya está hecho en:

- `EasyLab-V2/context/AuthContext.tsx`
- `api-easylab-v2/src/auth/auth.controller.ts` (`POST /auth/resend-verification`)
- `EasyLab-V2/pages/VerifyEmail.tsx`

## 4. Probar en local

```powershell
# Terminal 1 — API
cd api-easylab-v2
npm run start:dev

# Terminal 2 — Móvil (IP en Config.ts)
cd EasyLab-V2
npx expo start
```

Flujos a probar:

1. Registro 3 pasos → verify-email → login
2. Recuperar contraseña recover-1 → 2 → 3
3. Cambiar contraseña (logueado)
4. Reenviar código en verify-email

## 5. Dónde leer las specs

| Ruta | Contenido |
|------|-----------|
| `openspec/specs/auth-login/spec.md` | Login |
| `openspec/specs/auth-registration/spec.md` | Registro |
| `openspec/specs/auth-mobile-client/spec.md` | Cliente móvil |
| `docs/GUIA-SDD-OpenSpec-EasyLab.md` | Guía completa SDD |
