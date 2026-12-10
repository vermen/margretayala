# Cloud — Demo de Margret Ayala

> **Estado:** diseño inicial; no hay URL de demo ni servicios provisionados. Ver [Spec 09](../specs/09-demo-nube.md) para alcance y criterios de aceptación.

## Cómo se conectan las piezas

```text
Navegador → web Next.js → API NestJS → Oracle
              Vercel      por validar    Always Free
```

La web conserva las cookies de sesión y llama a la API desde el servidor. La API valida permisos y consulta Oracle. Las credenciales de la base no llegan al navegador ni se configuran en el proyecto web.

## Qué falta configurar

| Pieza | Plan | Verificación pendiente |
| --- | --- | --- |
| GitHub | Enlazar el repositorio acordado | La Spec 08 está en un commit local. No hay remoto; falta preparar una publicación que no arrastre el log histórico de Playwright y revisar los permisos del material gráfico antes de subir. |
| Web | Vercel Hobby, `apps/web` | Configurar `API_URL` y `PUBLIC_WEB_URL`; comprobar compilación y cookies en HTTPS. |
| API | Evaluar un proyecto Vercel Hobby, `apps/api` | Probar carga del servidor y dependencias, `/health` y una consulta real a Oracle. `/health` por sí solo no prueba la base. |
| Oracle | Autonomous AI Transaction Processing Always Free | Confirmar disponibilidad, acceso cifrado, usuario de aplicación y migraciones. Guardar credenciales y, si se requiere, wallet fuera de Git. |
| Datos | Luis y registros ficticios; cuenta de Operación separada | Crear una carga reproducible y entregar credenciales fuera de GitHub. No usar la base local como respaldo conectado a internet. |

## Límites de la demo

- **Vercel Hobby:** solo demostración no comercial. Una solicitud a una función admite 4,5 MB por defecto. El flujo local de comprobantes recibe originales de hasta 16 MiB; en la demo se probarán archivos ficticios pequeños y se informará el límite sin cambiar el flujo local.
- **Oracle Always Free:** hasta 20 GB por base. El volumen de ejemplos no es el riesgo principal; la disponibilidad regional y la inactividad sí pueden afectar la continuidad.
- **Recuperación:** versionar migraciones y ejemplos sin credenciales. Si se pierde la instancia, crear otra elegible, aplicar migraciones, cargar los ejemplos y actualizar los secretos del despliegue. Verificar después ambos roles y el enlace de cotización.
- **Correo:** no usar el buzón local en la nube. Las cuentas de demo se prepararán con contraseña; habilitar activación o recuperación por correo requiere un remitente de prueba autorizado.
- **Repositorio:** no subir capturas ni registros temporales de navegador. `.playwright-mcp/` está ignorado y fuera del árbol actual; una versión anterior incluyó un log de pruebas, y el primer push no debe publicar ese historial sin sanearlo.

## Referencias

- [Vercel: despliegue de NestJS](https://vercel.com/docs/frameworks/backend/nestjs) y [límite de solicitudes](https://vercel.com/docs/functions/limitations#request-body-size).
- [Vercel: términos del plan Hobby](https://vercel.com/legal/terms#hobby-plan).
- [Oracle: recursos de base de datos Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm#database).
