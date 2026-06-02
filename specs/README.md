# SDD en EasyLab v2 — Guía para desarrolladores

## ¿Qué es SDD?

**Specification-Driven Development** significa que **primero escribimos QUÉ hace el sistema, y después escribimos el código que lo implementa**. No es OpenSpec ni una metodología pesada. Es simplemente tener una fuente única de verdad escrita antes de codificar.

## ¿Qué archivos usamos?

| Archivo | Qué contiene | Quién lo escribe |
|---|---|---|
| `openapi/*.yaml` | Endpoints de la API (método, ruta, parámetros, respuesta) | El que desarrolla el módulo |
| `gherkin/*.feature` | Reglas de negocio en lenguaje natural (Gherkin) | El que desarrolla el módulo |
| `business-rules/*.md` | Reglas de negocio en texto plano (alternativa ligera a Gherkin) | El que desarrolla el módulo |

## Flujo diario

```
1. TOMAS una tarea del backlog
       ↓
2. ESPECIFICAS: escribes o modificas el .yaml / .feature del módulo
       ↓
3. COMMITEAS: `git commit -m "spec(points): define GET /points/map response"`
       ↓
4. CODIFICAS: implementas controlador, servicio, frontend
       ↓
5. VERIFICAS: pruebas manuales o automatizadas contra la spec
       ↓
6. COMMITEAS: `git commit -m "feat(points): implement GET /points/map"`
```

## Ejemplo rápido

**Antes (sin SDD):**
> "Haz un endpoint que devuelva los puntos de donación."

**Con SDD:**
> Abres `specs/openapi/points.yaml`, escribes:
> ```yaml
> /points/map:
>   get:
>     summary: Puntos activos para el mapa (fijos + móviles con ubicación)
>     responses:
>       '200':
>         content:
>           application/json:
>             schema:
>               type: array
>               items:
>                 properties:
>                   id: { type: number }
>                   name: { type: string }
>                   type: { type: string, enum: [FIXED, MOBILE] }
>                   latitude: { type: number }
>                   longitude: { type: number }
> ```

Luego implementas sabiendo exactamente qué devolver.

## ¿Cuándo escribo specs?

- **Siempre antes de empezar un endpoint o feature nuevo.**
- **Cuando cambias un endpoint existente**, primero actualizas la spec y luego el código. Así tu compañero ve el cambio en el PR de la spec antes de que toques producción.
- **Cuando encuentras un bug**, primero escribes un escenario Gherkin que reproduzca el bug, luego lo arreglas.

## Reglas del equipo

1. **Nadie hace merge de código sin spec actualizada.** El reviewer (tu compañero) verifica que la spec coincida con la implementación.
2. **Las specs se escriben en español** (los usuarios son hispanohablantes, el dominio es donación de sangre).
3. **Las specs viven en `/specs/`**, en la raíz del repositorio unificado.
4. **Una spec por recurso** (points.yaml, banners.yaml, requirements.yaml, notifications.yaml).
5. **Los features de Gherkin solo para reglas críticas** (validaciones, cálculos, flujos con condiciones). No para CRUDs simples.

## ¿Qué specs existen hoy?

| Archivo | Módulo |
|---|---|
| `openapi/points.yaml` | Puntos de donación fijos + mapa |
| `openapi/mobiles.yaml` | Unidades móviles |
| `openapi/banners.yaml` | Banners publicitarios |
| `openapi/requirements.yaml` | Requisitos del donante |
| `openapi/notifications.yaml` | Notificaciones push |
| `openapi/certificates.yaml` | Certificado de donación / carnet |
| `gherkin/donor-card.feature` | Reglas para generar el carnet de donante |
| `gherkin/mobile-point.feature` | Reglas de visibilidad de punto móvil en el mapa |
| `business-rules/points.md` | Reglas de negocio de puntos de donación |
| `business-rules/donor-card.md` | Reglas de negocio del carnet de donante |

## Preguntas frecuentes

**¿Y si la spec se desactualiza respecto al código?**
Se actualiza antes del próximo PR. Es responsabilidad del que hace el cambio.

**¿Revisamos specs en las code reviews?**
Sí. El reviewer mira primero el diff de `/specs/` para entender qué cambió, luego revisa el código.

**¿Y si es un hotfix urgente?**
Puedes codificar primero, pero dentro de las 24h hábiles siguientes tienes que actualizar la spec y hacer un PR separado. No negociable.

**¿Necesitamos herramientas de validación?**
Al inicio no. Basta con que leas el YAML y verifiques que coincide con tu implementación. Cuando el equipo crezca, podemos agregar validación automática.
