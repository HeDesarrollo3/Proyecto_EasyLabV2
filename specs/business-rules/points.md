# Reglas de Negocio — Puntos de Donación

## 1. Tipos de Punto

- **FIXED**: Sede física permanente. Se almacena en `donation_points`.
- **MOBILE**: Unidad móvil (bus). Se almacena en `mobile_units`.

## 2. Visibilidad en el Mapa (`GET /points/map`)

- Solo puntos con `isActive = true` aparecen en el mapa.
- Un punto móvil SOLO aparece si tiene `latitude` y `longitude` definidos (no null).
- Los puntos se devuelven combinados en un solo array. El campo `type` distingue fijo de móvil.
- Los móviles tienen `id` con formato `mobile-{id}` para evitar colisiones con fijos.

## 3. Admin Web

- `GET /points/admin` devuelve solo fijos (de `donation_points`).
- `GET /mobiles/units` devuelve solo móviles (de `mobile_units`).
- No hay un endpoint único de admin que combine ambos. El admin gestiona fijos y móviles por separado.

## 4. Ubicación de Móviles

- La ubicación de un móvil se actualiza mediante `PATCH /mobiles/location/{id}`.
- Este endpoint recibe latitud, longitud y dirección. Está diseñado para ser usado por un tracker GPS.
- El campo `last_update` se actualiza automáticamente con `@UpdateDateColumn`.

## 5. Validaciones

- `name` es obligatorio (max 100 chars).
- `address` es obligatorio para fijos, opcional para móviles.
- `latitude` y `longitude` son obligatorios para fijos.
- `plate` es obligatorio para móviles.
