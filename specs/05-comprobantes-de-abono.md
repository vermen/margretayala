# SPEC 05 — Comprobantes de abono

> **Estado:** Implemented
>
> **Depende de:** [SPEC 03 — Confirmación de fecha y anticipos](03-confirmacion-fecha-anticipos.md) y [SPEC 04 — Solicitudes, cotizaciones y medidas](04-solicitudes-cotizaciones-medidas.md)
>
> **Fecha:** 2026-12-09
>
> **Objetivo:** Permitir que el cliente reporte un abono hecho fuera de la tienda y que el equipo verifique su comprobante desde el pedido, sin duplicar el registro del anticipo.
>
> **Referencia visual:** [Guía visual de Margret Ayala](../apps/web/references/guia-visual.md).

## Alcance

**Cliente, sin cuenta**

- Una vez aceptada la cotización, en el mismo enlace privado aparece **Reportar abono**. El formulario queda ligado al pedido de esa aceptación. No se elige ni se envía un identificador de pedido desde el navegador.
- Si el negocio ha configurado sus datos de cobro, el enlace muestra **Cómo pagar con Nequi**: nombre del titular y número o llave que el cliente puede copiar. Si el negocio facilita un [QR oficial de Nequi](https://ayuda.nequi.com.co/hc/es/articles/38968836243597), el cliente puede verlo y guardarlo. El número o la llave siguen visibles para quien está usando el mismo celular con el que va a pagar. Si no hay datos configurados, no se muestra la sección.
- El cliente realiza el pago fuera del sitio. Al reportarlo, indica monto en COP enteros, fecha efectiva del pago y medio: **Efectivo**, **Transferencia**, **Billetera digital (Nequi u otra)** u **Otro**. Adjunta una foto tomada con la cámara o elegida de la galería, o un PDF.
- Antes de enviar, puede revisar o reemplazar el archivo. Al terminar, ve **Comprobante recibido, pendiente de verificar**. El enlace no muestra el archivo almacenado, el historial interno ni el total recibido.
- El reporte está disponible desde la aceptación hasta que el equipo cierre la recepción en ese pedido. El vencimiento de la oferta original no cierra una recepción ya habilitada. Un enlace de una cotización no aceptada, reemplazada o inválida no habilita reportes.

**Equipo, con sesión interna**

- Desde el detalle del pedido, el equipo ve los reportes y puede abrir el comprobante, contrastarlo con el pago real y resolver el reporte. También puede crear un reporte con un comprobante recibido por otro canal, incluso en pedidos manuales.
- El negocio suministra los datos de su propio Nequi y comprueba que el número o la llave, el titular y el QR correspondan al mismo destino. Solo quien tenga acceso a la configuración del servidor puede cambiarlos. No se usa el WhatsApp del cliente ni el teléfono de contacto de la tienda como destino por defecto.
- Después de verificar que el dinero llegó, el equipo puede **Registrar anticipo** con los datos del reporte, sin volver a digitarlos, o **Vincular anticipo existente** si ya registró el mismo pago. Puede corregir los datos al registrar el anticipo sin alterar lo que el cliente reportó originalmente.
- Si la evidencia no sirve o el dinero no se confirma, puede **Rechazar reporte** con motivo obligatorio. El reporte no se borra. En caso de error, el cliente puede presentar otro reporte mientras siga habilitada la recepción.
- El equipo puede **Cerrar recepción** y **Reabrir recepción** por pedido. Esto solo cambia la posibilidad de reportar desde el enlace: no impide revisar reportes pendientes, cargar evidencia desde el panel o consultar la cotización aceptada.

**Fuera de alcance**

- Cobros en línea, generación de QR dinámicos, integración con la API de Nequi, validación bancaria automática, conciliación automática y notificaciones automáticas.
- Cuentas de clientes, permisos nuevos para el equipo y despliegue en la nube. Se mantienen como trabajos separados.

## Modelo de datos

| Entidad | Campos y reglas |
| --- | --- |
| `Order` | Añade `advanceReportingOpen`, abierto por defecto. El acceso desde el enlace requiere además una aceptación registrada para ese pedido. |
| `OrderAdvanceReport` | `id`, `orderId`, `source` (`client_link` o `staff`), `createdByStaffId` cuando corresponda, `amountCop`, `paidDate`, `method`, `createdAt` y clave de envío para que un reintento no duplique el reporte. Los datos originales se conservan. |
| Resolución de `OrderAdvanceReport` | `status` (`pending`, `confirmed`, `rejected`), `reviewedByStaffId`, `reviewedAt`, `rejectionReason` y `advanceId` al confirmar. Un reporte se resuelve una sola vez. El vínculo a un anticipo activo debe corresponder al mismo pedido. Resolver y crear o vincular el anticipo es una sola transacción. |
| `OrderAdvanceEvidence` | Un archivo por reporte: `reportId`, tipo validado, tamaño y contenido privado en un BLOB de Oracle. Se guardan imágenes JPEG o PNG, o PDF. El archivo final no supera 4 MiB; las fotos de iPhone y Android, incluido HEIC, se normalizan cuando haga falta sin exigir al cliente que las convierta manualmente. |
| `NequiPaymentInstructions` | Configuración global del negocio en el servidor: titular, número o llave y archivo del QR oficial opcional. No hay credenciales de Nequi ni destino editable desde el enlace. Los datos se muestran solo en el enlace aceptado mientras se reciben reportes. |

- La API valida el contenido y el tamaño del archivo, no solo su nombre o tipo declarado. El contenido no se publica ni se devuelve en listados. Solo se sirve mediante una consulta protegida del detalle del pedido y no se guarda en caché.
- La fecha efectiva no puede ser futura según el calendario de `America/Bogota`. Se reutilizan los montos, medios y demás reglas de `OrderAdvance` de la Spec 03.
- El **Total recibido** sigue sumando solo anticipos activos. Crear o rechazar un reporte no cambia ese total; vincular un anticipo existente tampoco lo incrementa.

## Plan de implementación

1. **Persistencia aditiva.** Añadir `apps/api/migrations/009_order_advance_reports.sql` con el estado de recepción, los reportes y sus archivos privados. Conservar pedidos y anticipos actuales.
2. **Recepción y acceso en la API.** Incorporar el módulo `apps/api/src/modules/advance-reports/` para recibir reportes desde el enlace aceptado o el panel, validar archivos, evitar duplicados por reintento y consultar evidencia con sesión interna. Aplicar el cierre o reapertura solo al acceso desde el enlace.
3. **Resolución en la API.** Reutilizar el flujo de anticipos para confirmar un nuevo registro o vincular uno activo del mismo pedido. Incorporar el rechazo con motivo y proteger la resolución concurrente.
4. **Flujo del cliente, con prioridad para móvil.** Añadir **Cómo pagar con Nequi** cuando esté configurado y **Reportar abono** a `apps/web/src/app/c/[token]/page.tsx`. El formulario permite cámara o archivo, revisión previa, envío y reintento sin perder monto, fecha ni medio. Si el navegador obliga a elegir el archivo de nuevo, indicarlo de forma explícita.
5. **Revisión en el panel, con prioridad para móvil.** Añadir la sección **Comprobantes de abono** al detalle en `apps/web/src/app/operacion/(panel)/pedidos/[orderId]/page.tsx`. Mostrar el estado, abrir la evidencia, adjuntar desde el panel, resolver y controlar la recepción.

## Criterios de aceptación

- [ ] Desde el enlace de una cotización aceptada, el cliente puede reportar un abono sin cuenta. Una cotización no aceptada, reemplazada o un enlace alterado no permiten enviar reportes.
- [ ] Cerrar la recepción impide nuevos reportes desde el enlace, pero no impide consultar la cotización ni operar desde el panel. Reabrir restaura el formulario en el mismo enlace.
- [ ] Con Nequi configurado, el cliente puede copiar el número o la llave desde el celular y guardar el QR si existe. El QR no es obligatorio para pagar fuera del sitio ni para reportar el abono. Si Nequi no está configurado, la sección se oculta y aún se pueden reportar pagos por otros medios.
- [ ] El formulario acepta una foto de cámara o galería y un PDF válido. Rechaza archivos no admitidos o que excedan el límite, montos no positivos o decimales y fechas futuras.
- [ ] Un error de carga explica cómo reintentar y conserva monto, fecha y medio. Reintentar el mismo envío o pulsar dos veces no crea otro reporte.
- [ ] Un reporte de `100 000 COP` no cambia el **Total recibido** mientras esté pendiente ni si se rechaza. Al confirmarlo como nuevo anticipo, suma `100 000 COP` una sola vez, incluso con confirmaciones simultáneas.
- [ ] Vincular el reporte a un anticipo activo de `100 000 COP` ya registrado en el mismo pedido conserva el total. No se puede vincular a un anticipo anulado ni de otro pedido.
- [ ] El equipo puede adjuntar evidencia desde un pedido manual. El rechazo exige motivo y conserva la evidencia y el historial. Los reportes persisten al reiniciar la API.
- [ ] Sin sesión interna no se pueden abrir archivos, revisar reportes ni leer el historial de anticipos. El listado general de pedidos y el enlace del cliente no exponen comprobantes.
- [ ] El cliente puede tomar o elegir el archivo, revisar, enviar y reintentar en **Safari de iPhone y Chrome de Android**, probados en dispositivos reales. El equipo puede abrir y resolver un reporte desde el celular. Las vistas funcionan desde **360 px de ancho**, con controles táctiles de al menos **44 × 44 px**, sin desplazamiento horizontal y con errores visibles en texto. El mismo recorrido funciona en portátil.

## Decisiones tomadas

- **El mismo enlace, sin cuenta.** No se introduce otro enlace para un pedido que ya nació de una cotización aceptada.
- **Una evidencia por reporte.** Reduce la complejidad de elegir, revisar y reintentar desde el celular.
- **Almacenamiento privado en Oracle.** No se añade un proveedor de archivos en esta etapa.
- **Verificación humana.** Un comprobante no prueba por sí solo que el dinero llegó. No se crea un anticipo al recibirlo ni se deducen coincidencias automáticamente.
- **Nequi como instrucción, no como pasarela.** Se comparten los datos del negocio y un QR oficial opcional. El pago lo hace el cliente desde su aplicación y el equipo verifica que ingresó.
- **Móvil primero.** La aceptación exige completar el trámite en celulares reales, no solo revisar el diseño en un emulador.

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Archivo sensible expuesto al público | Guardar como BLOB privado, no generar URLs públicas y comprobar sesión y pedido al consultar. No registrar archivos, tokens ni datos del pago en logs. |
| Descontar o sumar el mismo abono más de una vez | Distinguir reporte de anticipo, ofrecer vinculación a un registro existente y aplicar deduplicación y transacciones. |
| Fotos incompatibles o conexión móvil inestable | Admitir y normalizar las fotos habituales del teléfono, mostrar el estado de carga y conservar los datos al reintentar. |
| Uso indebido de un enlace compartido | Restringir el enlace a su pedido aceptado, limitar cargas y permitir que el equipo cierre la recepción sin perder el historial. |
| Transferencia a un destino equivocado | Mostrar el titular y usar solo el número, la llave y el QR configurados y verificados por el negocio. No derivar el destino de otros contactos. |

## Qué no se hará en esta spec

No se cobra en línea, no se valida dinero automáticamente y no se crean cuentas de clientes, roles ni infraestructura en la nube. Los comprobantes no confirman entregas ni cambian el precio del pedido.
