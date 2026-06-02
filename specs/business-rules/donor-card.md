# Reglas de Negocio — Carnet Digital de Donante

## 1. Propósito

El carnet digital permite al donante acreditarse como donante voluntario de sangre. A diferencia del certificado de donación (que prueba una donación específica), el carnet refleja el historial acumulado del donante.

## 2. Datos que debe contener

| Campo             | Fuente                        |
|---|---|
| Nombre completo   | Patients.firstName + lastName |
| Identificación    | Patients.identification + tipo documento |
| Tipo de sangre    | Tharsis (última donación) o entrada manual administrativa |
| Total donaciones  | Tharsis (conteo histórico)   |
| Última donación   | Tharsis (fecha más reciente) |
| Estado            | "Activo" si donó en últimos 12 meses, "Suspendido" si pasó más de 12 meses |
| QR / Código       | (Futuro) Token firmado con JWT para verificación |

## 3. Reglas de negocio

| Regla | Descripción |
|---|---|
| R1 | Solo pacientes con `state = 'A'` (verificado) pueden generar carnet |
| R2 | Si el paciente tiene 0 donaciones, el carnet se genera igual con "0" y "N/A" en última donación |
| R3 | El estado "Activo" se calcula: última donación < 12 meses desde hoy |
| R4 | El estado "Suspendido" se muestra si última donación > 12 meses o no tiene donaciones |
| R5 | El carnet se genera en formato PDF tamaño ID-1 (85.6 x 53.98 mm) |
| R6 | El carnet incluye un código QR con un token firmado JWT que expira en 1 año (para verificación por terceros) |

## 4. Validaciones

- `patientId` debe existir en tabla `Patients`.
- Si el paciente no está verificado (state != 'A'), error 401.
- Si `patientId` no existe, error 404.

## 5. Diferencia clave con Certificado

| Aspecto | Certificado actual | Carnet digital (propuesto) |
|---|---|---|
| Qué prueba | Una donación específica | Condición de donante activo |
| Datos de entrada | donorInfo + donationInfo | patientId |
| Fuente de datos | Tharsis (por donación) | Patients + Tharsis (historial) |
| Formato | PDF carta con plantilla | PDF/PNG tamaño carnet (ID-1) |
| Tiene QR | No | Sí (token JWT) |
| Caducidad | Por evento | 1 año (token QR) |
