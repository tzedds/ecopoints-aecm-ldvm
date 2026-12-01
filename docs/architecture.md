# Arquitectura de EcoPoints

EcoPoints registra entregas de reciclaje, permite que un encargado las apruebe o rechace y convierte las aprobadas en puntos para los participantes.

## 1. Arquitectura de producción

```mermaid
flowchart LR
  subgraph Cliente
    B["Navegador"]
  end
  subgraph Produccion["Producción"]
    N["Netlify<br/>Nuxt 4 generado de forma estática"]
    R["Render<br/>API Express 5 en Docker"]
    P[("PostgreSQL<br/>Render")]
  end
  B -->|"HTTPS"| N
  B -->|"HTTPS + token JWT"| R
  R -->|"SQL"| P
```

El navegador descarga el frontend desde Netlify y llama directamente a la API en Render con un token JWT. Solo la API habla con la base de datos.

## 2. Entorno local

```mermaid
flowchart LR
  W["web<br/>Nuxt :3001"] -->|"HTTP"| A["api<br/>Express :3000"]
  A -->|"SQL"| D[("db<br/>PostgreSQL :5432")]
```

`docker compose up --build` levanta los tres servicios. La base carga el esquema y los datos de demostración la primera vez que se crea.

## 3. Flujo de integración y despliegue

```mermaid
flowchart LR
  F["feature/*"] -->|"Pull Request + revisión"| D["develop"]
  D -->|"Pull Request + CI en verde"| M["master"]
  M -->|"despliegue automático"| N["Netlify"]
  M -->|"despliegue automático"| R["Render"]
  CI["GitHub Actions<br/>typecheck, pruebas y build"] -.-> D
  CI -.-> M
```

1. Cada tarea se trabaja en una rama `feature/*` creada desde `develop`.
2. Se abre un Pull Request a `develop`, que revisa el otro integrante. GitHub Actions ejecuta las verificaciones y, si alguna falla, el PR no se puede integrar.
3. Al terminar cada semana se abre un Pull Request de `develop` a `master`.
4. Al integrarse en `master`, Netlify reconstruye el frontend y Render reconstruye la API.

## 4. Componentes

| Componente | Tecnología | Ubicación | Despliegue |
|---|---|---|---|
| Frontend | Nuxt 4, Vue 3, TypeScript, Tailwind CSS, Pinia | `apps/web` | Netlify (`netlify.toml`) |
| API REST | Node.js, Express 5, TypeScript | `apps/api` | Render, imagen Docker (`render.yaml`, `docker/api.Dockerfile`) |
| Base de datos | PostgreSQL 16 | `database/` | Render |
| Local | Docker Compose | `compose.yaml`, `docker/web.Dockerfile` | Solo desarrollo |
| CI | GitHub Actions | `.github/workflows/ci.yml` | GitHub |

El repositorio es un monorepo con npm workspaces, por lo que el frontend y la API comparten el mismo `package-lock.json` y se instalan con un solo `npm install`.

## 5. Modelo de datos

```mermaid
erDiagram
  users ||--o{ recycling_entries : "registra"
  users ||--o{ recycling_entries : "valida"
  materials ||--o{ recycling_entries : "clasifica"
  recycling_entries ||--o| point_logs : "genera"
  users ||--o{ point_logs : "acumula"

  users {
    int id PK
    string name
    string email UK
    string password_hash
    string role
    timestamptz created_at
  }
  materials {
    int id PK
    string name UK
    string unit
    int points_per_unit
    boolean active
  }
  recycling_entries {
    int id PK
    int user_id FK
    int material_id FK
    int quantity
    string status
    timestamptz created_at
    int validated_by FK
    timestamptz validated_at
  }
  point_logs {
    int id PK
    int user_id FK
    int entry_id FK
    int points
    timestamptz created_at
  }
```

Reglas que impone la propia base de datos:

- `users.role` solo acepta `participant` o `manager`.
- `recycling_entries.status` solo acepta `pending`, `approved` o `rejected`.
- Una entrega pendiente no tiene validador ni fecha de validación, y una entrega ya resuelta siempre los tiene (restricción `chk_validation_consistency`).
- `point_logs.entry_id` es único, así que una entrega no puede generar puntos dos veces.
- Cantidades y puntos son enteros positivos.

## 6. Endpoints de la API

Todos los endpoints cuelgan de `/api`. Los errores tienen siempre la forma `{ "error": "mensaje", "code": "CODIGO" }`.

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `GET /api/health` | Público | Estado de la API |
| `POST /api/auth/login` | Público | Inicia sesión y devuelve `{ token, user }` (el token dura 8 horas) |
| `GET /api/auth/me` | Con sesión | Datos del usuario autenticado |
| `GET /api/materials` | Público | Catálogo de materiales activos con sus puntos por unidad |
| `POST /api/entries` | Con sesión | Registra una entrega a nombre del usuario del token, en estado `pending` |
| `GET /api/entries/mine` | Con sesión | Entregas del usuario autenticado |
| `GET /api/entries?status=` | Encargado | Todas las entregas, con filtro opcional por estado |
| `PATCH /api/entries/:id/approve` | Encargado | Aprueba una entrega pendiente y calcula los puntos |
| `PATCH /api/entries/:id/reject` | Encargado | Rechaza una entrega pendiente |
| `GET /api/points/me` | Con sesión | Total de puntos y movimientos del usuario |
| `GET /api/history?status=&page=&limit=` | Con sesión | Historial paginado: el participante ve lo suyo y el encargado ve todo |
| `GET /api/ranking` | Con sesión | Ranking de participantes por puntos |

Códigos de error: `BAD_REQUEST` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409) e `INTERNAL_ERROR` (500).

## 7. Decisiones técnicas

1. **Los puntos se calculan solo en el backend.** El frontend nunca envía puntos ni estados. Al aprobar, la API multiplica `cantidad × points_per_unit` y lo guarda en `point_logs`, de modo que nadie puede sumar puntos desde fuera.
2. **Aprobar y rechazar ocurre dentro de una transacción con bloqueo de fila** (`SELECT ... FOR UPDATE`). Si dos encargados validan la misma entrega al mismo tiempo, el segundo recibe un `409 CONFLICT` y no se duplican puntos.
3. **Autenticación con JWT y roles.** El login compara la contraseña con un hash bcrypt y devuelve un token de 8 horas. Un middleware valida el token y otro restringe rutas por rol (`participant` o `manager`).
4. **Integridad en la base de datos, no solo en el código.** Las restricciones `CHECK`, las llaves foráneas y el índice único de `point_logs.entry_id` protegen los datos aunque haya un error en la API.
5. **Consultas con parámetros.** Todas las consultas SQL usan parámetros (`$1`, `$2`...), lo que evita la inyección SQL. Los filtros del historial se arman con parámetros.
6. **Errores centralizados.** Un manejador único devuelve siempre el mismo formato `{ error, code }`, y el frontend decide qué mostrar según el código (por ejemplo, un `401` cierra la sesión).
7. **Frontend estático en Netlify.** Nuxt se genera con `nuxt generate` y se sirve como sitio estático; las rutas desconocidas se redirigen a `200.html` para que funcione la navegación del lado del cliente. La dirección de la API se fija al construir mediante `NUXT_PUBLIC_API_BASE`.
8. **API en contenedor Docker en Render.** Render construye la imagen desde `docker/api.Dockerfile` (compilación en dos etapas, usuario sin privilegios) y no usa `compose.yaml`; este archivo es solo para desarrollo local.
9. **Pruebas contra una base real.** Las pruebas de la API usan una base separada que termina en `_test`, con el esquema y el seed reales, y se niegan a correr contra cualquier otra para no borrar datos. El frontend se prueba con Vitest sobre los stores y las páginas.
10. **Integración continua obligatoria.** El CI corre typecheck, pruebas y build en cada Pull Request, con un servicio de PostgreSQL para las pruebas de la API.

## 8. Limitaciones del plan gratuito

- La API de Render se suspende por inactividad, así que la primera petición después de un rato puede tardar cerca de un minuto.
- La base de datos gratuita de Render tiene vigencia limitada. Conviene hacer un respaldo antes de que expire.

## 9. Más documentación

- [Despliegue](deploy.md)