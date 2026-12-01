# API de EcoPoints

URL de producción: https://ecopoints-api-op38.onrender.com
Todas las rutas empiezan con `/api`. Los cuerpos y las respuestas son JSON.

## Autenticación

Las rutas protegidas exigen el header:

```
Authorization: Bearer <token>
```

El token se obtiene con `POST /api/auth/login`. Es un JWT firmado (HS256) que lleva el id y el rol del usuario y dura 8 horas.

| Rol | Puede |
|---|---|
| `participant` | Registrar entregas, ver las suyas, su historial y sus puntos, ver el ranking |
| `manager` | Todo lo anterior que aplique, además de listar, aprobar y rechazar entregas, y ver el historial de todos |

## Formato de errores

Todos los errores responden así:

```json
{ "error": "mensaje legible", "code": "NOT_FOUND" }
```

| Estado | `code` | Cuándo |
|---|---|---|
| 400 | `BAD_REQUEST` | Datos inválidos o faltantes, JSON mal formado |
| 401 | `UNAUTHORIZED` | Sin token, token inválido o vencido, credenciales incorrectas |
| 403 | `FORBIDDEN` | El rol no tiene permiso |
| 404 | `NOT_FOUND` | El recurso o la ruta no existe |
| 409 | `CONFLICT` | La entrega ya fue validada |
| 500 | `INTERNAL_ERROR` | Fallo del servidor (mensaje genérico; el detalle queda en el log) |

## Endpoints

### Públicos

#### `GET /api/health`
Comprueba que la API está viva.

```json
{ "status": "ok", "service": "ecopoints-api", "timestamp": "2026-11-23T21:46:22.532Z" }
```

#### `GET /api/materials`
Catálogo de materiales activos, ordenados por nombre.

```json
[
  { "id": 4, "name": "Latas de aluminio", "unit": "kg", "points_per_unit": 8 },
  { "id": 2, "name": "Plástico PET", "unit": "kg", "points_per_unit": 5 }
]
```

#### `POST /api/auth/login`
Cuerpo: `{ "email": "participante@ecopoints.test", "password": "..." }`

Respuesta 200:

```json
{
  "token": "eyJhbGciOi...",
  "user": { "id": 1, "name": "Ana Participante", "email": "participante@ecopoints.test", "role": "participant" }
}
```

Errores: `400` si falta email o password, `401` si las credenciales son incorrectas (el mismo mensaje para correo inexistente y contraseña errónea).

### Con sesión

#### `GET /api/auth/me`
Datos del usuario del token.

```json
{ "id": 1, "name": "Ana Participante", "email": "participante@ecopoints.test", "role": "participant" }
```

#### `POST /api/entries`
Registra una entrega pendiente. El usuario sale del token: cualquier `user_id` o `points` que se envíe se ignora.

Cuerpo: `{ "material_id": 2, "quantity": 5 }` (enteros positivos).

Respuesta 201:

```json
{ "id": 7, "user_id": 1, "material_id": 2, "quantity": 5, "status": "pending", "created_at": "2026-11-21T22:25:24.761Z" }
```

Errores: `400` datos inválidos, `401` sin token, `404` material inexistente o inactivo.

#### `GET /api/entries/mine`
Entregas del usuario, de la más reciente a la más antigua.

```json
[
  { "id": 7, "material_name": "Plástico PET", "unit": "kg", "quantity": 5, "status": "approved", "created_at": "2026-11-21T22:25:24.761Z" }
]
```

`status` puede ser `pending`, `approved` o `rejected`.

#### `GET /api/points/me`
Puntos acumulados y sus movimientos (solo entregas aprobadas), del más reciente al más antiguo.

```json
{
  "total": 50,
  "movements": [
    { "id": 2, "entry_id": 4, "points": 25, "material_name": "Plástico PET", "unit": "kg", "quantity": 5, "created_at": "2026-11-21T22:25:30.723Z" }
  ]
}
```

Sin puntos: `{ "total": 0, "movements": [] }`. El total se calcula con una suma sobre `point_logs`.

#### `GET /api/ranking`
Participantes ordenados por puntos, de mayor a menor. Los empates comparten posición (1, 1, 3...). Incluye a los participantes con 0 puntos y no incluye al encargado.

```json
[
  { "position": 1, "user_id": 3, "name": "Bruno Reciclador", "total_points": 80 },
  { "position": 1, "user_id": 4, "name": "Carla Verde", "total_points": 80 },
  { "position": 3, "user_id": 1, "name": "Ana Participante", "total_points": 15 }
]
```

#### `GET /api/history`
Historial de entregas con filtros y paginación, de la más reciente a la más antigua. Un participante ve solo las suyas; el encargado ve las de todos.

Parámetros de consulta (todos opcionales):

| Parámetro | Valores | Por defecto |
|---|---|---|
| `status` | `pending`, `approved` o `rejected` | todos |
| `page` | entero positivo | `1` |
| `limit` | entero positivo, máximo `50` | `10` |

Ejemplo: `GET /api/history?status=approved&page=1&limit=5`

Respuesta 200:

```json
{
  "data": [
    {
      "id": 7,
      "user_name": "Ana Participante",
      "material_name": "Plástico PET",
      "unit": "kg",
      "quantity": 5,
      "status": "approved",
      "points": 25,
      "created_at": "2026-11-21T22:25:24.761Z",
      "validated_by_name": null,
      "validated_at": "2026-11-21T22:25:30.723Z"
    }
  ],
  "page": 1,
  "limit": 5,
  "total": 12,
  "total_pages": 3
}
```

Notas:

- `points` solo tiene valor en entregas aprobadas; en pendientes y rechazadas es `null`.
- `validated_by_name` solo se informa al encargado; a un participante le llega siempre `null`.
- Si `page` supera el número de páginas, `data` llega vacío.
- Sin resultados: `"data": []`, `"total": 0` y `"total_pages": 0`.

Errores: `400` si `status` no es válido, si `page` o `limit` no son enteros positivos, o si `limit` supera 50; `401` sin token.

### Solo encargado (`manager`)

#### `GET /api/entries?status=pending`
Todas las entregas, más antiguas primero. El filtro `status` es opcional (`pending`, `approved` o `rejected`; otro valor responde `400`).

```json
[
  {
    "id": 3, "user_id": 1, "user_name": "Ana Participante",
    "material_name": "Latas de aluminio", "unit": "kg", "quantity": 3, "status": "pending",
    "created_at": "2026-11-20T22:03:46.083Z", "validated_by": null, "validated_at": null
  }
]
```

Un participante recibe `403`.

#### `PATCH /api/entries/:id/approve`
Aprueba una entrega pendiente. En una sola transacción se bloquea la fila, se verifica que siga pendiente, se calculan los puntos (`cantidad × points_per_unit`), se guardan en `point_logs` y se registra quién validó y cuándo.

```json
{ "id": 3, "user_id": 1, "status": "approved", "validated_by": 2, "validated_at": "2026-11-22T03:49:41.291Z", "points": 24 }
```

Errores: `400` id inválido, `401` sin token, `403` no es encargado, `404` no existe, `409` ya fue validada.

#### `PATCH /api/entries/:id/reject`
Rechaza una entrega pendiente. Misma forma de respuesta, con `"status": "rejected"` y `"points": 0`. No genera puntos.

## Reglas de negocio

1. Solo las entregas aprobadas generan puntos.
2. Los puntos los calcula el backend; el frontend nunca los envía.
3. Una entrega validada no se puede validar otra vez (`409`), ni con peticiones simultáneas.
4. Cada validación registra quién la hizo y cuándo.
5. Solo el encargado valida entregas.