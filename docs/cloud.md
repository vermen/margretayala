# Cloud — Demo de Margret Ayala

> **Estado:** la [web](https://margretayala-web.vercel.app) y la [API](https://margretayala-api.vercel.app/health/ready) están en Vercel con Neon Free. Se verificaron ambos ingresos, los pedidos de Luis, la cotización sin sesión, la carga y apertura de comprobantes por HTTPS y la aceptación con correo e invitación desde ese correo. Ver [Spec 09](../specs/09-demo-nube.md).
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
| Web | `margretayala-web` en Vercel Hobby, `apps/web` | Ingresos verificados en HTTPS. Operación abre «Por atender» por defecto; el pedido ficticio de Luis está en «Registrados». En `efbb45f` se verificaron por HTTPS la cabecera móvil centrada, el copy sin «confección femenina» y el tipo de prenda en **Cotizar**. |
| API | Proyecto `margretayala-api`, raíz `apps/api` | Corregido `ERR_REQUIRE_ESM`. `/health` y `/health/ready` responden 200 desde Vercel; los dos roles consultan sus pedidos y los accesos cruzados se rechazan. En `efbb45f` quedaron desplegadas las rutas de correo de la aceptación y de invitación. |
| PostgreSQL | Proyecto Neon Free exclusivo de la demo | Migraciones aplicadas por la URL directa. El runtime usa la URL con pooler; ambas deben verificar el certificado mediante `sslmode=verify-full`. |
| Datos | Luis y registros de ejemplo; cuenta de Operación separada | Datos cargados. Verificados los dos ingresos y los rechazos de acceso cruzado por HTTP. Entregar credenciales por privado. |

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
- **Comprobantes en HTTPS:** después de desplegar `e9daeec`, un JPEG y un PDF ficticios devolvieron 200. Al usar la misma clave de envío quedó un solo reporte pendiente, y Operación pudo abrir el JPEG desde la web. La prueba no confirmó dinero recibido.
- **Correo de la aceptación en HTTPS:** el despliegue `efbb45f` respondió 400 al enviar un cuerpo inválido al endpoint de correo de una aceptación, y 401 a la invitación sin sesión. El guardado completo se cubre en la suite aislada; para probarlo en la nube, el cliente debe guardar su correo una sola vez desde el enlace privado.
- **Neon:** el cómputo de Free se suspende con inactividad y se reactiva al consultar. La primera visita puede tardar más. No usar el plan gratuito como garantía de disponibilidad permanente.
- **Recuperación:** las migraciones y los ejemplos están versionados sin contraseñas. Si se pierde el proyecto, crear otro, aplicar migraciones, cargar los ejemplos y actualizar los secretos del despliegue. Verificar después ambos roles y el enlace de cotización.
- **Correo:** no usar el buzón local en la nube. La aceptación de una cotización puede guardar el correo que escribe el cliente, y la invitación de Operación usa ese dato sin volver a digitarlo. Enviar el código de activación todavía requiere un remitente autorizado; mientras no esté configurado, el panel prepara el enlace pero advierte que no se puede completar la activación.
- **Repositorio:** no subir capturas ni registros temporales de navegador. `.playwright-mcp/` está ignorado y fuera del árbol actual, pero un log previo con un enlace local de cotización quedó en el historial del remoto. Verificar si el enlace sigue vigente y si requiere invalidación; no reutilizar en la nube la clave local de firma ni publicar el enlace en documentación.

## Referencias

- [Vercel: despliegue de NestJS](https://vercel.com/docs/frameworks/backend/nestjs) y [límite de solicitudes](https://vercel.com/docs/functions/limitations#request-body-size).
- [Vercel: términos del plan Hobby](https://vercel.com/legal/terms#hobby-plan).
- [Neon: planes](https://neon.com/docs/introduction/plans), [conexión con pooler](https://neon.com/docs/connect/connection-pooling) y [pausa automática](https://neon.com/docs/introduction/scale-to-zero).
