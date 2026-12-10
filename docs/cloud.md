# Cloud — Demo de Margret Ayala

> **Estado:** `main` está en [GitHub](https://github.com/vermen/margretayala). Neon Free ya tiene las tablas y datos de demo. Vercel creó el proyecto de la API, pero el primer despliegue devolvió 500; la web aún no está desplegada. Ver [Spec 09](../specs/09-demo-nube.md).
>
> **Preparado en la rama de la Spec 09:** adaptador y migraciones PostgreSQL, carga repetible de Luis y Operación, verificación `/health/ready` y límite de archivos de la demo. La suite aislada no necesita cuentas de nube.

## Cómo se conectan las piezas

```text
Navegador → web Next.js → API NestJS → PostgreSQL
              Vercel      por validar     Neon Free
```

La web conserva las cookies de sesión y llama a la API desde el servidor. La API valida permisos y consulta PostgreSQL. Las credenciales de la base no llegan al navegador ni se configuran en el proyecto web. Oracle, su configuración y sus datos locales no se usan en este despliegue.

## Qué falta configurar

| Pieza | Plan | Verificación pendiente |
| --- | --- | --- |
| GitHub | Remoto enlazado; `main` publicada | La versión actual no incluye artefactos de Playwright. Queda revisar el enlace local presente en el historial y los permisos del material gráfico antes de compartir la demo. |
| Web | Vercel Hobby, `apps/web` | Configurar `API_URL`, `PUBLIC_WEB_URL` y `NEXT_PUBLIC_DEMO_MODE=1`; comprobar compilación y cookies en HTTPS. |
| API | Proyecto `margretayala-api`, raíz `apps/api` | Neon con pooler ya funciona desde una API local. El primer despliegue falló con `ERR_REQUIRE_ESM`; la API se cambió a módulos ES nativos. Falta desplegar ese ajuste y verificar `/health` y `/health/ready`. |
| PostgreSQL | Proyecto Neon Free exclusivo de la demo | Migraciones aplicadas por la URL directa. El runtime usa la URL con pooler; ambas deben verificar el certificado mediante `sslmode=verify-full`. |
| Datos | Luis y registros ficticios; cuenta de Operación separada | Datos cargados. Verificados los dos ingresos y los rechazos de acceso cruzado por HTTP. Entregar credenciales por privado. |

## Preparar la base de demo

1. En [Neon](https://console.neon.tech/), iniciar sesión y crear un proyecto Free exclusivo de la demo. No introducir credenciales de Oracle.
2. Desde `apps/api`, guardar la URL directa `POSTGRES_MIGRATION_URL`, `DEMO_STAFF_PASSWORD` y `DEMO_CUSTOMER_PASSWORD` en `.env.local` o `.env.demo.local`. Ambos se ignoran en Git. Mantenerlos separados del `.env` de Oracle y no copiar sus valores al chat ni a Git.
3. Compilar, aplicar las migraciones de PostgreSQL y cargar los ejemplos:

   ```sh
   npm ci
   npm run build
   node --env-file=.env.local dist/tools/migrate-postgres.js
   node --env-file=.env.local dist/tools/seed-postgres-demo.js
   ```

4. En el proyecto de API usar la URL con pooler (`POSTGRES_URL`) y no subir las variables de migración ni de carga. Comprobar `/health/ready` antes de conectar la web. En la web configurar `API_URL` y `PUBLIC_WEB_URL` con las URL HTTPS correspondientes, y `NEXT_PUBLIC_DEMO_MODE=1` al compilar.
5. Entrar como `operaciones-demo@example.test` y `luis-demo@example.test` con sus contraseñas privadas. Verificar los dos roles, abrir la cotización de ejemplo y probar un comprobante ficticio pequeño desde la URL pública.

## Límites de la demo

- **Vercel Hobby:** solo demostración no comercial. Una solicitud a una función admite 4,5 MB por defecto. El modo demo limita cada foto o PDF a 4 MiB para dejar margen al formulario. El flujo local sigue recibiendo fotos originales de hasta 16 MiB.
- **Neon:** el cómputo de Free se suspende con inactividad y se reactiva al consultar. La primera visita puede tardar más. No usar el plan gratuito como garantía de disponibilidad permanente.
- **Recuperación:** las migraciones y los ejemplos están versionados sin contraseñas. Si se pierde el proyecto, crear otro, aplicar migraciones, cargar los ejemplos y actualizar los secretos del despliegue. Verificar después ambos roles y el enlace de cotización.
- **Correo:** no usar el buzón local en la nube. Las cuentas de demo se prepararán con contraseña; habilitar activación o recuperación por correo requiere un remitente de prueba autorizado.
- **Repositorio:** no subir capturas ni registros temporales de navegador. `.playwright-mcp/` está ignorado y fuera del árbol actual, pero un log previo con un enlace local de cotización quedó en el historial del remoto. Verificar si el enlace sigue vigente y si requiere invalidación; no reutilizar en la nube la clave local de firma ni publicar el enlace en documentación.

## Referencias

- [Vercel: despliegue de NestJS](https://vercel.com/docs/frameworks/backend/nestjs) y [límite de solicitudes](https://vercel.com/docs/functions/limitations#request-body-size).
- [Vercel: términos del plan Hobby](https://vercel.com/legal/terms#hobby-plan).
- [Neon: planes](https://neon.com/docs/introduction/plans), [conexión con pooler](https://neon.com/docs/connect/connection-pooling) y [pausa automática](https://neon.com/docs/introduction/scale-to-zero).
