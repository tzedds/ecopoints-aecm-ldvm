# Backlog

Equipo de dos: Eduardo y David. Cada tarea fue una rama `feature/*` con Pull Request revisado por el otro integrante.

## Semana 1: catálogo, registro base y despliegue

| # | Tarea | Responsable | Estado |
|---|---|---|---|
| 1.1 | Esqueleto del monorepo | David | Hecho |
| 1.2 | API Express 5 + TypeScript con `/api/health` | David | Hecho |
| 1.3 | Frontend Nuxt 4 + Tailwind + Pinia | David | Hecho |
| 1.4 | Esquema SQL y seed | Eduardo | Hecho |
| 1.5 | Docker Compose | Eduardo | Hecho |
| 1.6 | `api.Dockerfile` para Render | David | Hecho |
| 1.7 | `GET /api/materials` | David | Hecho |
| 1.8 | Catálogo en el frontend | Eduardo | Hecho |
| 1.9 | `POST /api/entries` | David | Hecho |
| 1.10 | Formulario de entregas | Eduardo | Hecho |
| 1.11 | Render (API y PostgreSQL) | Eduardo | Hecho |
| 1.12 | Netlify | Eduardo | Hecho |
| 1.13 | Release a `master` | Ambos | Hecho |

## Semana 2: validación de entregas y puntos

| # | Tarea | Responsable | Estado |
|---|---|---|---|
| 2.1 | CI con GitHub Actions y checks obligatorios | Eduardo | Hecho |
| 2.2 | Login con bcrypt + JWT y roles | Eduardo | Hecho |
| 2.3 | Pantalla de login y sesión | David | Hecho |
| 2.4 | Entregas seguras (usuario desde el token) | Eduardo | Hecho |
| 2.5 | Mis entregas | David | Hecho |
| 2.6 | Aprobar y rechazar con transacción | Eduardo | Hecho |
| 2.7 | Panel del encargado | David | Hecho |
| 2.8 | Manejador central de errores | Eduardo | Hecho |
| 2.9 | Resumen de puntos | Eduardo | Hecho |
| 2.10 | Pantalla Mis puntos | David | Hecho |
| 2.11 | Release a `master` con demo en producción | Ambos | Hecho |

Correcciones posteriores: el formulario de entregas no enviaba el token (se detectó en producción)
y recargar la página cerraba la sesión (se resolvió desactivando el SSR y agregando una redirección en Netlify).

## Semana 3: ranking, historial, pruebas y documentación

| # | Tarea | Responsable | Estado |
|---|---|---|---|
| 3.1 | `GET /api/ranking` | Eduardo | Hecho |
| 3.2 | Pantalla del ranking | Eduardo | Hecho |
| 3.3 | Historial con filtros y paginación (API) | David | Hecho |
| 3.4 | Pantalla del historial | David | Hecho |
| 3.5 | Pruebas de integración de la API | Eduardo | Hecho |
| 3.6 | Pruebas en el CI | David | Hecho |
| 3.7 | Arquitectura y README | David | Hecho |
| 3.8 | `api.md`, evidencias y respaldo de la base | Eduardo | Hecho |
| 3.9 | Release final a `master` y pruebas de aceptación | Ambos | Pendiente |

## Mejoras futuras (fuera del MVP)

- Registro de usuarios nuevos desde la interfaz (hoy las cuentas salen del seed).
- Pruebas automáticas del historial.
- Cookie `httpOnly` para el token y renovación de sesión.
- Lint del código.
- Pruebas automáticas del frontend de extremo a extremo.
- Cambiar las contraseñas de demostración en producción.
- Migrar a un plan sin vencimiento de la base de datos.