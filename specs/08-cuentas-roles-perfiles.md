# SPEC 08 — Cuentas, roles y perfiles

> **Estado:** Implementada y verificada en local con datos ficticios. Envío de correo real pendiente de configuración; Google sigue siendo opcional.
>
> **Objetivo:** Ofrecer al cliente un lugar para consultar sus pedidos cuando ya hay una relación con el negocio, sin poner una cuenta como requisito para cotizar o abonar.
>
> **Depende de:** [SPEC 04 — Solicitudes, cotizaciones y medidas](04-solicitudes-cotizaciones-medidas.md), [SPEC 05 — Comprobantes de abono](05-comprobantes-de-abono.md) y [SPEC 06 — Recorridos de cliente y equipo](06-recorridos-cliente-equipo.md).
>
> **Referencia visual:** [Guía visual de Margret Ayala](../apps/web/references/guia-visual.md).

## Qué gana el cliente

> **No necesitas una cuenta para empezar. Cuando confirmemos tu abono, podrás activar «Mis pedidos» para consultar tus compras, tus abonos confirmados y la fecha de entrega acordada, sin buscar enlaces en WhatsApp.**

1. **Sin cuenta:** el cliente solicita, acepta y envía el comprobante desde el enlace privado actual. Esto sigue funcionando si decide no activar una cuenta.
2. **Después del primer abono confirmado:** el sistema ofrece al equipo **Invitar a Mis pedidos**. Subir un comprobante no activa la invitación por sí solo. Un abono manual ya verificado también puede habilitarla si el pedido está vinculado a una ficha.
3. **Con cuenta:** el cliente entra a **Mis pedidos** y consulta los pedidos de su ficha. El pedido que dio lugar a la invitación aparece en la lista principal junto con los pedidos creados desde la activación. Los demás pedidos previos de esa ficha aparecen en **Pedidos anteriores**. La cuenta es opcional y la invitación no se envía automáticamente en esta primera versión.

## Qué ve cada persona

| Perfil | Acceso |
| --- | --- |
| Visitante sin cuenta | Solicita una cotización. Con el enlace privado consulta esa cotización, la acepta y reporta un abono si está habilitado. No consulta el historial completo. |
| Cliente con cuenta | Ve solo sus pedidos vinculados, sus prendas, el precio aceptado cuando existe, los abonos confirmados y la fecha de entrega acordada si ya se registró. |
| Equipo | Opera en **Pedidos** como hoy. Verifica abonos, confirma la ficha correcta y gestiona las invitaciones. No usa la vista del cliente para operar. |

- Mostrar **Fecha por acordar** cuando no hay fecha confirmada. No inventar un saldo si no hay un precio guardado ni un estado de confección que el sistema no registra.
- No mostrar al cliente archivos internos, motivos de auditoría, borradores ni la ficha operativa completa. No habrá editor de medidas ni de contactos del negocio desde **Mis pedidos** en esta primera versión.
- No se crean subroles internos sin acordar antes qué tarea necesita permisos distintos.

## Cuenta y ficha: vinculadas, no duplicadas

- La cuenta identifica a quien inicia sesión. La ficha interna agrupa a la persona con sus pedidos y medidas. **Activar la cuenta vincula la ficha existente; no crea una segunda ficha.**
- Un nombre, un número digitado o el enlace privado de cotización no bastan por sí solos para desbloquear el historial. Si el pedido no tiene ficha, el contacto cambió o hay un conflicto, el equipo lo revisa antes de invitar; no se fusionan fichas automáticamente.
- La vinculación no modifica pedidos, abonos ni copias de cotizaciones aceptadas. Las cuentas del equipo existentes y sus sesiones se conservan.

## Decisión aprobada: cuándo ofrecer la cuenta

- El equipo puede invitar a **Mis pedidos** después de confirmar el **primer abono**. Recibir la foto o el PDF no basta. Crear la cuenta sigue siendo opcional, y no activarla no interrumpe el recorrido por el enlace privado.

## Activación, ingreso y recuperación

1. **Invitación:** tras verificar el primer abono, el equipo confirma la ficha y acuerda un correo personal con el titular por un canal confiable. Envía manualmente por WhatsApp una invitación privada, revocable, de un solo uso y con vencimiento. No hay registro abierto.
2. **Activación:** el cliente abre la invitación, confirma el código enviado al correo acordado y crea una contraseña de al menos 12 caracteres. El correo no se puede sustituir desde el enlace y el enlace por sí solo no concede acceso. La cuenta se vincula a la ficha existente una sola vez.
3. **Ingreso:** clientes y equipo usan el mismo formulario de correo y contraseña. El servidor envía al cliente a **Mis pedidos** y al equipo a **Operación**, con sesiones y permisos separados. El ingreso habitual del cliente no envía correos, códigos ni enlaces. «Continuar con Google» es opcional y Facebook queda fuera de esta versión.
4. **Recuperación:** cambiar de número no cambia las credenciales. Si olvida la contraseña, pierde el correo o activó una cuenta con el flujo anterior sin contraseña, el equipo verifica al titular presencialmente y prepara una recuperación con el correo acordado (el mismo si aún lo controla). El titular verifica el código y crea una contraseña. No basta un número nuevo, una cotización ni conocer datos de pedidos. Al completar la recuperación se revocan las sesiones anteriores y deja de funcionar la contraseña anterior.

- **Punto de entrada:** «Mis pedidos» abre el espacio privado si la sesión de cliente sigue activa; de lo contrario, muestra el formulario de ingreso. La activación empieza desde la invitación; el ingreso público no ofrece reclamar fichas ni revela si un correo tiene cuenta.
- **Coste:** validar una opción de correo sin coste para el volumen previsto antes de habilitar el envío real. No contratar un servicio de pago sin aprobación. Google no bloquea la primera entrega.

## Dirección visual: la puerta digital del atelier

- Tomar como referencia el mockup de la vitrina abierta, en la mitad inferior de la página 17 del manual de marca. Simplificarlo a un encuadre desde el umbral: marco vino, interior crema con luz cálida, prendas en tonos suaves y una flor de trazo fino en el vidrio. Es una interpretación editorial, no una foto del local real.
- Acompañar la imagen con un saludo breve sobre fondo claro: «Hola, Ana. Este es tu espacio». Usar Bodoni Moda para titulares y Montserrat para datos y acciones, según la guía visual.
- Dar un poco más de cuerpo a los titulares y mantener legibles las fechas e importes en móvil. Las tarjetas deben tener un borde fino pero visible, sin marcos pesados ni sombras marcadas.
- Mostrar los pedidos justo después de la bienvenida. En móvil, la imagen es una franja breve; no hay video ni una pantalla intermedia. Cada tarjeta muestra prendas y entrega; el detalle muestra el precio aceptado cuando exista y los abonos confirmados. La consulta funciona aunque no cargue la imagen.

## Criterios de aceptación

- [ ] Luis solicita, acepta y reporta un abono sin iniciar sesión. Un comprobante pendiente o rechazado no habilita la invitación.
- [ ] Tras confirmar el abono, el equipo puede invitar a Luis. Luis puede seguir usando el enlace privado si decide no activar la cuenta.
- [ ] Luis activa la cuenta asociada a su ficha existente. No se duplican fichas ni pedidos aunque se reintente la activación.
- [ ] Una invitación vencida, revocada o reutilizada no vuelve a conceder acceso. Con el enlace de una cotización o solo con el WhatsApp no se puede reclamar una ficha.
- [ ] Quien recibe un enlace reenviado no puede activarlo con un código enviado a su propio correo. El código se envía únicamente al correo acordado con el titular.
- [ ] Un código vencido o usado no permite activar ni recuperar una cuenta; los intentos y reenvíos tienen límites.
- [ ] Luis puede volver a entrar con su correo y contraseña, incluso tras cambiar de número, sin recibir otro código ni enlace. El ingreso limita intentos y no revela si el correo está registrado.
- [ ] El mismo formulario envía al cliente a su espacio privado y al equipo a Operación según la credencial validada.
- [ ] La recuperación asistida no se completa sin verificar al titular y su correo; la contraseña y las sesiones anteriores quedan invalidadas.
- [ ] El servidor, no solo la navegación, impide que otra cuenta vea pedidos o abonos de Luis aunque conozca sus identificadores. Un cliente tampoco puede usar acciones del equipo.
- [ ] Luis encuentra en la lista principal el pedido que dio lugar a su invitación, aunque sea anterior a la activación. Los demás pedidos previos de su ficha aparecen en **Pedidos anteriores**, sin duplicados ni pedidos de otras fichas.
- [ ] **Mis pedidos** muestra abonos confirmados y fechas confirmadas, sin hacer pasar un comprobante pendiente por dinero recibido ni mostrar una fecha solicitada como acordada.
- [ ] Los flujos de cliente sin cuenta, cliente con cuenta y equipo siguen siendo operables en celular y tienen un punto de entrada claro.
- [ ] A 360 px, la bienvenida no obliga a atravesar una portada para consultar los pedidos. Las tarjetas son legibles, no hay desplazamiento horizontal y el acceso al detalle funciona con teclado y sin imagen.

## Orden de implementación

1. **Propuesta visual:** validar el encuadre de la bienvenida y la disposición de las tarjetas con datos ficticios.
2. **Invitación y cuenta:** implementar la elegibilidad por abono confirmado, el vínculo con la ficha y los flujos de activación, ingreso y recuperación por correo. Confirmar antes el servicio de envío y su coste.
3. **Consulta privada:** conectar listado y detalle a la API, con autorización por pedido, datos visibles limitados e historial de la ficha verificada.
4. **Verificación:** probar los tres recorridos con datos ficticios, incluidos los intentos de acceso entre cuentas y la regresión del enlace sin cuenta.

**Fuera de alcance:** despliegue en la nube, cobro en línea, notificaciones automáticas por WhatsApp y gestión avanzada de permisos del equipo.
