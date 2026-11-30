# Despliegue

## URLs

- API (Render): https://ecopoints-api-op38.onrender.com
- Frontend (Netlify): https://ecopointsaecmldvm89.netlify.app

## Importante del plan gratuito de Render

- La API se duerme tras 15 minutos sin uso. La primera petición tarda cerca de 1 minuto.
  Antes de una demo, abrir `/api/health` para despertarla.
- La base de datos expira a los 30 días de su creación y se borra tras 14 días más.

## Fechas de la base de datos

- Respaldo realizado: 29/11/2026 (archivo `ecopoints-respaldo.dump`, fuera del repositorio)
  Verificado: restaurado en una base de prueba con 2 usuarios, 6 materiales, 14 entregas y 9 registros de puntos.

## Cómo hacer el respaldo

1. En Render: `ecopoints-db` → Connections → copiar la **External Database URL**.
   No compartirla ni subirla al repo.
2. En PowerShell:

```powershell
$env:DB_URL = "PEGAR_LA_URL"
mkdir C:\Users\tzoan\respaldos -Force
docker run --rm -e DB_URL -v "C:/Users/tzoan/respaldos:/out" postgres:8 sh -c 'pg_dump "$DB_URL" -Fc -f /out/ecopoints-respaldo.dump'
Remove-Item Env:DB_URL
```
Al restaurar en un servidor distinto pueden aparecer errores `role "ecopoints" does not exist`.
Son solo permisos: crear antes el rol (`CREATE ROLE ecopoints;`) o usar `pg_restore --no-privileges`.

El archivo `.dump` queda en `C:\Users\tzoan\respaldos`, fuera del repo.

## Despliegue automático

Cada merge a `master` actualiza la API en Render.