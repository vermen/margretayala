# SPEC 09 — Demo de portafolio en la nube

> **Estado:** especificación inicial. Todavía no hay repositorio remoto enlazado, recursos provisionados ni despliegue.
>
> **Objetivo:** compartir una URL de Margret Ayala que funcione sin depender del computador local y permita a la clienta revisar el producto y dar feedback. Es una demo no comercial, no la puesta en operación del negocio.
>
> **Depende de:** [Spec 08 — Cuentas, roles y perfiles](08-cuentas-roles-perfiles.md). Guía de trabajo: [Cloud](../docs/cloud.md).

## Qué se podrá mostrar

- La portada, **Cotizar** y el enlace privado de una cotización de ejemplo mantienen el recorrido sin cuenta.
- **Luis** es una ficha ficticia con pedidos y abonos de ejemplo. Entra a **Mis pedidos** con correo y contraseña y solo ve sus propios pedidos.
- La clienta del proyecto puede entrar a **Operación** con una cuenta de equipo de la demo y revisar el flujo completo. Las credenciales se entregan por privado; ni el README ni el repositorio contienen contraseñas.
- Se conservan o recrean los ejemplos verificados como ficticios, inicialmente unos 5–10 registros de negocio. No se importa toda la base local, ni se copian sesiones, hashes de contraseñas, comprobantes reales, contactos reales o secretos de desarrollo.
- No se configuran datos reales de Nequi ni se envían mensajes o correos a clientes reales. El ingreso habitual no depende del correo; la activación y la recuperación desde la nube quedan pendientes de un remitente de prueba autorizado.

## Arquitectura y restricciones

- **Web:** proyecto Vercel Hobby con raíz `apps/web`, desde GitHub. **API:** segundo proyecto candidato en Vercel con raíz `apps/api`; primero validar arranque, dependencias y conexión cifrada a Oracle. Solo la API accede a la base.
- **Datos:** Oracle Autonomous AI Transaction Processing Always Free, si está disponible en la región de la cuenta. Aplicar las migraciones al esquema nuevo y cargar ejemplos reproducibles con las cuentas de demo. No usar `ADMIN` para el runtime.
- **Comprobantes:** las solicitudes que pasan por Vercel Hobby tienen un límite de 4,5 MB, inferior a los 16 MiB que el flujo local admite para el archivo original. La primera demo solo compromete cargar archivos ficticios pequeños y explicar claramente el límite. No se cambia el límite local ni se añade almacenamiento de pago.
- **Continuidad:** la URL no depende de `localhost`. La base gratuita puede quedar inactiva; las migraciones y los datos de ejemplo deben poder reconstruirla desde un esquema vacío. Los cambios realizados durante una demostración no forman parte del conjunto reproducible salvo que se incorporen explícitamente como ejemplos.

## Orden de implementación

1. **Preparar publicación.** Cerrar la Spec 08, decidir el repositorio remoto y revisar que el código publicable no incluya secretos, datos privados ni material gráfico que no se pueda redistribuir.
2. **Probar infraestructura.** Crear solo recursos gratuitos autorizados; verificar el despliegue de la API, su salud y una consulta cifrada a Oracle con el usuario de aplicación. No abrir el acceso al panel hasta completar esta comprobación.
3. **Recrear los datos.** Aplicar migraciones y cargar ejemplos repetibles; comprobar que Luis y Operación pueden autenticarse con credenciales distintas y que no se duplican los ejemplos al repetir la carga.
4. **Publicar y revisar.** Configurar la web, probar los recorridos por HTTPS y compartir la URL y las credenciales por canales separados. Documentar cómo restaurar los ejemplos y qué queda fuera de la demo.

## Criterios de aceptación

- [ ] La web responde por HTTPS sin depender de procesos ni archivos del computador local.
- [ ] El equipo entra a Operación y Luis a Mis pedidos; la sesión de Luis no permite acceso al panel ni a pedidos de otra ficha.
- [ ] La cotización de ejemplo se puede abrir sin cuenta; la demo permite adjuntar un comprobante ficticio pequeño y revisarlo con una cuenta de equipo.
- [ ] El repositorio no contiene credenciales, datos personales reales, una exportación de Oracle ni enlaces privados activos.
- [ ] Se puede recuperar un esquema limpio con migraciones y datos de ejemplo, sin comprar servicios.

**Fuera de alcance:** migración de datos reales, puesta en producción comercial, automatización de invitaciones, cobro en línea y ajustes pedidos por la clienta después de su revisión.
