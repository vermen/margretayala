# SPEC 04 — Solicitudes, cotizaciones y medidas

> **Estado:** approved
>
> **Depende de:** [SPEC 01 — Registro manual de pedidos](01-pedidos-manuales.md) y [SPEC 03 — Confirmación de fecha y anticipos](03-confirmacion-fecha-anticipos.md)
>
> **Fecha:** 2026-12-09
>
> **Objetivo:** Permitir que un cliente solicite y acepte una cotización a medida sin registrarse, sin sustituir el registro manual de pedidos.
>
> **Referencia visual:** [Guía visual de Margret Ayala](../apps/web/references/guia-visual.md).

## Alcance

### Solicitud y preparación

- El cliente deja su número de WhatsApp, describe la prenda y elige entre compartir sus medidas o pedir ayuda. Las medidas son opcionales y su ausencia no impide enviar la solicitud.
- Para compartir medidas se muestran campos separados de busto, cintura y cadera en centímetros. Cada campo es opcional; las medidas declaradas no se consideran verificadas automáticamente.
- El equipo revisa las solicitudes y puede iniciar cotizaciones desde el panel, con o sin un pedido previo. Se conserva el flujo de pedidos manuales.
- El equipo mantiene fichas internas con nombre y WhatsApp, y puede actualizar sus datos y registrar medidas verificadas. No son cuentas de clientes.
- Al preparar una cotización o registrar un pedido, el equipo puede buscar por WhatsApp y confirmar si vincula una ficha existente o crea una nueva. La solicitud pública no crea fichas. Los pedidos manuales pueden seguir registrándose sin ficha.
- El equipo fija manualmente el precio a medida en COP y define la vigencia antes de publicar.
- El equipo puede reutilizar medidas verificadas del mismo cliente. Cada cotización guarda su propia copia de las medidas que utiliza; los cambios posteriores a las medidas de referencia no alteran esa copia.

### Publicación y aceptación

- Al pulsar **Publicar y preparar WhatsApp**, el sistema publica la versión de la cotización y genera un enlace privado. El panel puede abrir WhatsApp con un mensaje preparado o copiar el enlace; el equipo pulsa **Enviar** en WhatsApp. No se integra un servicio de mensajería de pago.
- Cada versión publicada empieza **Pendiente de enviar**. El equipo puede abrir de nuevo el mensaje, copiar el mismo enlace o marcar el envío como realizado. El sistema no comprueba el envío ni la entrega. Una versión nueva reemplaza a la anterior solo al publicarse.
- El cliente abre el enlace y acepta explícitamente sin iniciar sesión. Abrir el enlace no equivale a aceptar. Una versión vencida o reemplazada no se puede aceptar.
- Al aceptar, se crea un solo pedido si la cotización no tiene uno asociado, o se vincula la cotización al pedido existente. Repetir la aceptación, incluso con solicitudes simultáneas, no crea pedidos duplicados.
- Aceptar una cotización no confirma la fecha de entrega ni registra anticipos.
- Una cotización aceptada queda en consulta: el enlace muestra la aceptación registrada y el equipo puede ver el pedido vinculado. Para ofrecer otras condiciones, se prepara otra cotización.

## Plan de implementación

1. Incorporar la solicitud pública y su revisión en el panel, sin exigir cuenta ni medidas.
2. Incorporar fichas internas y la preparación de cotizaciones desde una solicitud o desde el panel, con precio en COP, vigencia, asociación opcional a un pedido y copia de las medidas utilizadas.
3. Incorporar la publicación por versión, la consulta del enlace privado y el envío manual gratuito por WhatsApp con mensaje preparado y estado registrado por el equipo.
4. Incorporar la aceptación sin cuenta, comprobando en el servidor que la versión sigue vigente y que no ha sido reemplazada. Guardar la aceptación y la creación o vinculación del pedido como una sola operación para evitar duplicados.

## Criterios de aceptación

- [ ] Un cliente sin cuenta puede enviar una solicitud con su WhatsApp y la descripción de la prenda, tanto si comparte medidas como si pide ayuda. No se bloquea el envío por falta de medidas.
- [ ] El equipo puede revisar la solicitud, fijar el precio en COP y definir la vigencia. También puede iniciar una cotización sin solicitud pública, con o sin un pedido previo, y seguir creando pedidos manuales.
- [ ] Al reutilizar medidas verificadas, solo se pueden usar las del mismo cliente. Actualizar las medidas de referencia no modifica la copia guardada en la cotización.
- [ ] El equipo puede buscar y actualizar fichas internas y confirmar el alta o la vinculación desde una cotización o un pedido manual. Enviar una solicitud pública por sí sola no crea ficha y un pedido manual se puede guardar sin vincularla.
- [ ] **Publicar y preparar WhatsApp** genera un enlace privado y deja la versión **Pendiente de enviar**. Abrir WhatsApp o copiar el enlace no altera ese estado ni crea otra versión. El envío solo se registra cuando el equipo lo marca manualmente.
- [ ] El enlace permite aceptar una versión vigente sin cuenta. Abrirlo no registra una aceptación. Un intento de aceptar una versión vencida o reemplazada no modifica ningún pedido.
- [ ] Aceptar sin un pedido previo crea exactamente uno, incluso ante reintentos o aceptaciones simultáneas. Aceptar con un pedido previo vincula la cotización a ese pedido sin crear otro.
- [ ] La aceptación no confirma ni cambia la fecha de entrega ni registra o modifica anticipos.

## Fuera de alcance

- Cálculo automático del precio.
- Cobros en línea.
- Carrito.
- Cuentas de clientes.
- Envíos por correo electrónico.
- Envío automático de WhatsApp, verificación de entrega y proveedores de mensajería de pago.
