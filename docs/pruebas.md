# Pruebas

El proyecto tiene dos grupos de pruebas automáticas. Ambos corren en cada Pull Request dentro de GitHub Actions.

## Pruebas de integración de la API

Levantan la API real y le hacen peticiones HTTP contra una base PostgreSQL aparte
(`ecopoints_test`), creada con el esquema y el seed reales. Cada prueba parte de cero.
La base nunca es la de desarrollo: las pruebas se niegan a correr si su nombre no termina en `_test`.

### Cómo correrlas

```powershell
docker compose up -d db
npm run test:api
```

### Qué cubren (14 pruebas)

| Regla | Pruebas |
|---|---|
| Solo las entregas aprobadas generan puntos | Pendiente: 0 puntos. Rechazada: 0 puntos. Aprobada: cantidad × puntos del material |
| Los puntos no se aceptan desde el frontend | La API ignora `points` y `user_id` al registrar y al aprobar |
| Una entrega no se valida dos veces | Segunda aprobación: 409. Aprobada no se rechaza. Dos aprobaciones simultáneas: solo una gana |
| Permisos | Participante no aprueba ni rechaza (403). Sin token (401). Solo el encargado lista las pendientes |
| Ranking | Orden descendente, empates compartidos, participantes con 0 y sin el encargado. Exige sesión |

### Resultado

```
ℹ tests 14
ℹ suites 5
ℹ pass 14
ℹ fail 0
```

## Pruebas del frontend

Escritas con Vitest, `@vue/test-utils` y `happy-dom`. Cubren el store de sesión (`auth.store.test.ts`),
el store de puntos (`points.store.test.ts`) y la pantalla de puntos (`points.page.test.ts`).

```powershell
npm run test:web
```

## En el CI

El workflow `.github/workflows/ci.yml` corre en cada Pull Request hacia `develop` o `master`,
y en cada push a esas ramas. Tiene dos jobs, y los dos son obligatorios para poder mergear:

| Job | Pasos |
|---|---|
| `api` | typecheck, pruebas de integración (con un servicio de PostgreSQL) y build |
| `web` | typecheck, pruebas del frontend y generación del sitio estático |

Un Pull Request con una prueba fallando no se puede integrar.

## Pruebas manuales en producción

Flujo completo en el sitio publicado: iniciar sesión como participante, registrar una entrega,
iniciar sesión como encargado, aprobar una y rechazar otra, y comprobar los puntos y los estados
en el sitio.

## Pendiente

- El endpoint del historial (`GET /api/history`) y la pantalla del ranking todavía no tienen pruebas automáticas.