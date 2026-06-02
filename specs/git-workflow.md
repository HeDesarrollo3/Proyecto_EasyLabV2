# Especificación de Flujo Git para EasyLab v2

## 1. Estructura de repositorios (fuente de verdad)

| Componente | Carpeta local | Repositorio remoto | Rama principal |
|------------|---------------|--------------------|----------------|
| **Proyecto General (unificado)** | `Proyecto_EasyLab-v2/` | `HeDesarrollo3/Proyecto_EasyLabV2.git` | `main` |
| **App Móvil** | `Proyecto_EasyLab-v2/EasyLab-V2/` | `DiegoVergel/EasyLab-V2.git` | `main` |
| **API Backend** | `Proyecto_EasyLab-v2/api-easylab-v2/` | `DiegoVergel/api-easylab-v2.git` | `main` |
| **Panel Admin** | `Proyecto_EasyLab-v2/EasyLabAdmin/` | (ninguno, va directo al repo general) | `main` |

> **Importante:** Los archivos dentro de `EasyLab-V2/` y `api-easylab-v2/` son rastreados **tanto por su propio Git como por el Git del proyecto general**. Por eso debemos seguir estrictamente este flujo.

---

## 2. Reglas de oro (obligatorias)

1. **Nunca hagas `git add .` a pelo en la raíz del proyecto general.** Siempre revisa con `git status` qué vas a agregar.
2. **Antes de sincronizar el repositorio general**, los sub-repos deben estar en `main` y sin cambios sin commit.
3. **No mezcles** en un mismo commit cambios de sub-repos y cambios propios del repo general (ej. `specs/`, `docs/`).
4. **El Panel Admin (`EasyLabAdmin/`)** se versiona directamente en el repo general. Usa ramas `feature/admin-*` para desarrollarlo.

---

## 3. Flujo diario para desarrolladores

### 3.1. Antes de empezar a codificar (sincronizar)
```powershell
# Ir a cada sub-repo y actualizar main
cd EasyLab-V2
git checkout main
git pull origin main

cd ../api-easylab-v2
git checkout main
git pull origin main
```

### 3.2. Crear rama de trabajo en el sub-repo correspondiente
```powershell
cd EasyLab-V2   # o api-easylab-v2
git checkout -b feature/nombre-modulo
# Ejemplo: feature/mapa-puntos-moviles
```

### 3.3. Desarrollar y hacer commits locales
```powershell
git add .
git commit -m "feat(mapa): agregar marcadores de puntos móviles"
```

### 3.4. Traer cambios del compañero (si los hay)
```powershell
git fetch origin
git merge origin/main
# o git rebase origin/main
# Resolver conflictos si existen
```

### 3.5. Subir rama y crear Pull Request
```powershell
git push -u origin feature/nombre-modulo
```
Luego en GitHub: crear PR desde `feature/...` hacia `main` del mismo repositorio. Tu compañero revisa y hace merge.

---

## 4. Sincronización del repositorio general (la haces TÚ o tu compañero después de cada merge)

### 4.1. Verificar limpieza de los sub-repos
```powershell
cd EasyLab-V2
git status --porcelain   # Debe estar VACÍO (no mostrar nada)
git diff --exit-code     # No debe mostrar diferencias
cd ../api-easylab-v2
git status --porcelain   # Debe estar VACÍO
```
Si algún sub-repo tiene cambios sin commit, no continúes. Sube esos cambios primero (o descártalos si no son necesarios).

### 4.2. Actualizar sub-repos a la última versión de main
```powershell
cd EasyLab-V2
git checkout main
git pull origin main
cd ../api-easylab-v2
git checkout main
git pull origin main
```

### 4.3. Actualizar el repositorio general
```powershell
cd ..   # Volver a la raíz Proyecto_EasyLab-v2
git checkout main
git pull origin main   # Traer cambios previos del repo general
```

### 4.4. Agregar y commitear los cambios de los sub-repos
```powershell
# Opción segura: agregar explícitamente las carpetas (sin incluir archivos basura)
git add EasyLab-V2/
git add api-easylab-v2/
# Verificar que no se agregaron node_modules, .env, etc.
git status
# Si ves algo indeseado, usa git reset para quitarlo
```
Luego haz commit con un mensaje que incluya los hashes de los sub-repos:
```powershell
cd EasyLab-V2
$hashApp = git rev-parse HEAD
cd ../api-easylab-v2
$hashApi = git rev-parse HEAD
cd ..
git commit -m "sync: App en commit $hashApp, API en commit $hashApi"
```

### 4.5. Subir al repo general
```powershell
git push origin main
```

---

## 5. Trabajo en el Panel Admin (EasyLabAdmin) y en specs/docs
Estos archivos no están en sub-repos, se versionan directamente en el repo general.

1. Crea una rama `feature/admin-banners` (por ejemplo) desde `main` del repo general.
2. Desarrolla y hace commits.
3. Crea PR hacia `main` del repo general (solicita revisión a tu compañero).
4. Una vez aprobado, hace merge.
5. **No mezcles** cambios de `EasyLabAdmin` con un commit de sincronización de sub-repos. Usa commits separados.

---

## 6. Script de sincronización automática (opcional pero recomendado)
Guarda este script como `sync-general.ps1` en la raíz del proyecto:
```powershell
Write-Host "=== Verificando limpieza de sub-repos ===" -ForegroundColor Cyan
cd EasyLab-V2
if (git status --porcelain) {
    Write-Host "ERROR: EasyLab-V2 tiene cambios sin commit" -ForegroundColor Red
    exit 1
}
cd ../api-easylab-v2
if (git status --porcelain) {
    Write-Host "ERROR: api-easylab-v2 tiene cambios sin commit" -ForegroundColor Red
    exit 1
}

Write-Host "=== Actualizando sub-repos ===" -ForegroundColor Cyan
cd ../EasyLab-V2
git checkout main && git pull origin main
cd ../api-easylab-v2
git checkout main && git pull origin main

Write-Host "=== Actualizando repo general ===" -ForegroundColor Cyan
cd ..
git checkout main
git pull origin main

Write-Host "=== Agregando cambios ===" -ForegroundColor Cyan
git add EasyLab-V2/
git add api-easylab-v2/
git status

$respuesta = Read-Host "¿Confirmas el commit? (s/n)"
if ($respuesta -eq 's') {
    $hashApp = (cd EasyLab-V2; git rev-parse HEAD)
    $hashApi = (cd api-easylab-v2; git rev-parse HEAD)
    git commit -m "sync: App en $hashApp, API en $hashApi"
    git push origin main
    Write-Host "¡Sincronización completada!" -ForegroundColor Green
} else {
    Write-Host "Cancelado." -ForegroundColor Yellow
}
```
Ejecútalo con PowerShell desde la raíz del proyecto.

---

## 7. .gitignore del repositorio general
El archivo `.gitignore` en la raíz del proyecto general debe contener las siguientes reglas de exclusión recursiva:
```gitignore
# Ignorar node_modules en cualquier nivel
**/node_modules/
**/.env
**/dist/
**/build/
**/.expo/
**/__pycache__/

# Archivos propios de IDE
.vscode/
.idea/
*.suo
*.user
```

---

## 8. Resolución de conflictos en el repo general
Si al hacer `git pull` en el repo general aparecen conflictos en archivos dentro de `EasyLab-V2/` o `api-easylab-v2/`:
1. **No resuelvas los conflictos manualmente** dentro de esas carpetas.
2. En lugar de eso, asegúrate de que cada sub-repo esté actualizado en `main`.
3. Luego vuelve a agregar las carpetas al repo general con `git add EasyLab-V2/` (sobrescribirá la versión conflictiva con la versión limpia del sub-repo).
4. Haz commit.
Esto evita que el repo general tenga una mezcla incorrecta.
