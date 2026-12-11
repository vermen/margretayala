# SPEC 09 — Demo de portafolio en la nube

> **Estado:** completada el 10/12/2026. Web y API en Vercel con Neon Free; despliegue `b588dde` verificado por HTTPS (ingresos, cotización sin sesión, comprobantes, cabecera móvil, tipo de prenda y creación de cuenta desde la cotización aceptada).
>
> **Objetivo:** compartir una URL de Margret Ayala que funcione sin depender del computador local y permita a la clienta revisar el producto y dar feedback. Es una demo no comercial, no la puesta en operación del negocio.
>
> **Depende de:** [Spec 08 — Cuentas, roles y perfiles](08-cuentas-roles-perfiles.md). Guía de trabajo: [Cloud](../docs/cloud.md).

## Qué se podrá mostrar

- La portada, **Cotizar** y el enlace privado de una cotización de ejemplo mantienen el recorrido sin cuenta.
- **Luis** es una ficha ficticia con pedidos y abonos de ejemplo. Entra a **Mis pedidos** con correo y contraseña y solo ve sus propios pedidos.
- La clienta del proyecto puede entrar a **Operación** con una cuenta de equipo de la demo y revisar el flujo completo. Las credenciales se entregan por privado; ni el README ni el repositorio contienen contraseñas.
- Al aceptar una cotización, el cliente puede dejar su correo (opcional) y, en el mismo enlace, crear su cuenta con correo y contraseña. Entra a **Mis pedidos** de inmediato; el envío de códigos por correo queda solo para invitación y recuperación cuando haya un remitente autorizado.
- **Cotizar** pide el tipo de prenda y muestra solo las medidas que corresponden: una prenda inferior no solicita contorno de pecho.
- Se conservan o recrean los ejemplos verificados como ficticios, inicialmente unos 5–10 registros de negocio. No se importa toda la base local, ni se copian sesiones, hashes de contraseñas, comprobantes reales, contactos reales o secretos de desarrollo.
- No se configuran datos reales de Nequi ni se envían mensajes o correos a clientes reales. El ingreso habitual no depende del correo; la activación y la recuperación desde la nube quedan pendientes de un remitente de prueba autorizado.

## Arquitectura y restricciones

- **Web:** proyecto Vercel Hobby con raíz `apps/web`, desde GitHub. **API:** segundo proyecto candidato en Vercel con raíz `apps/api`; primero validar arranque, dependencias y conexión cifrada a PostgreSQL. Solo la API accede a la base.
- **Datos:** Neon Free, sin tarjeta, elegido sobre Supabase porque ya existe una API y no se necesita otro sistema de autenticación. PostgreSQL se activa explícitamente para la demo y tiene migraciones propias; el arranque local sigue usando Oracle por defecto. No ejecutar migraciones ni cargar ejemplos de PostgreSQL en Oracle.
- **Comprobantes:** las solicitudes que pasan por Vercel Hobby tienen un límite de 4,5 MB, inferior a los 16 MiB que el flujo local admite para el archivo original. La primera demo solo compromete cargar archivos ficticios pequeños y explicar claramente el límite. No se cambia el límite local ni se añade almacenamiento de pago.
- **Continuidad:** la URL no depende de `localhost`. La base gratuita puede quedar inactiva; las migraciones y los datos de ejemplo deben poder reconstruirla desde un esquema vacío. Los cambios realizados durante una demostración no forman parte del conjunto reproducible salvo que se incorporen explícitamente como ejemplos.

## Orden de implementación

1. **Preparar publicación.** Cerrar la Spec 08, decidir el repositorio remoto y revisar que el código publicable no incluya secretos, datos privados ni material gráfico que no se pueda redistribuir.
2. **Probar infraestructura.** Preparar el adaptador PostgreSQL y sus migraciones; probarlos en una base aislada sin tocar Oracle. Crear solo recursos gratuitos autorizados; verificar el despliegue de la API, `/health` y `/health/ready` con una conexión cifrada al esquema PostgreSQL. No compartir el panel hasta completar esta comprobación.
3. **Recrear los datos.** Aplicar migraciones y cargar ejemplos repetibles; comprobar que Luis y Operación pueden autenticarse con credenciales distintas y que no se duplican los ejemplos al repetir la carga.
4. **Publicar y revisar.** Configurar la web, probar los recorridos por HTTPS y compartir la URL y las credenciales por canales separados. Documentar cómo restaurar los ejemplos y qué queda fuera de la demo.

## Criterios de aceptación

- [x] La web responde por HTTPS sin depender de procesos ni archivos del computador local.
- [x] El equipo entra a Operación y Luis a Mis pedidos; la sesión de Luis no permite acceso al panel ni a pedidos de otra ficha.
- [x] La cotización de ejemplo se puede abrir sin cuenta; la demo permite adjuntar un comprobante pequeño y revisarlo con una cuenta de equipo.
- [x] La aceptación permite dejar un correo opcional y crear la cuenta con contraseña; Operación sigue usando ese correo para invitar si hace falta. La prenda inferior no pide contorno de pecho.
- [x] El repositorio no contiene credenciales, datos personales reales, una exportación de Oracle ni enlaces privados activos.
- [x] Se puede recuperar un esquema limpio con migraciones y datos de ejemplo, sin comprar servicios.
- [x] Oracle local conserva su configuración, esquema y datos; las operaciones de la demo no dependen de esa base. Las migraciones `013`–`014` se aplicaron también en Oracle para mantener el esquema local al día.

**Fuera de alcance:** migración de datos reales, puesta en producción comercial, automatización de invitaciones, cobro en línea y ajustes pedidos por la clienta después de su revisión.
