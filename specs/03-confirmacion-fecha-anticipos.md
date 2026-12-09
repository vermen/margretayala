# SPEC 03 — Confirmación de fecha y anticipos

> **Estado:** approved
>
> **Depende de:** [SPEC 01 — Registro manual de pedidos](01-pedidos-manuales.md)
>
> **Fecha:** 2026-12-08
>
> **Objetivo:** Permitir que el equipo confirme fechas de entrega y registre anticipos recibidos desde el detalle de un pedido, sin confundir el compromiso de entrega con el estado de los pagos.

## Alcance

**Incluye**

- Mostrar por separado la **Fecha solicitada** y la **Fecha de entrega confirmada**. Confirmar, cambiar o retirar la segunda no modifica la primera. No se presupone que ambas coincidan.
- Si no hay una fecha confirmada, el campo de confirmación empieza vacío. La fecha solicitada queda visible como referencia, sin precargarse.
- Permitir confirmar desde hoy en adelante. Para decidir qué día es hoy, usar el calendario de `America/Bogota`. Una confirmación guardada no se borra por el paso del tiempo.
- Registrar manualmente uno o varios anticipos en pesos colombianos enteros. Por cada anticipo, guardar el monto, la fecha efectiva del pago (hoy o anterior) y el medio: **Efectivo**, **Transferencia**, **Billetera digital** u **Otro**.
- Anular un registro equivocado con motivo obligatorio. Conservar el anticipo original marcado como anulado, quién lo anuló y cuándo. Mostrar como **Total recibido** solo la suma de anticipos no anulados.
- Ordenar el historial por fecha efectiva de pago, de la más reciente a la más antigua. Los anticipos anulados permanecen en su posición.
- Mostrar la fecha confirmada o **Sin confirmar** en el listado, sin agregar montos ni contactos. El historial de anticipos y el total solo aparecen en el detalle protegido.
- Reutilizar el acceso de cuentas internas, la API, Oracle y la [guía visual](../apps/web/references/guia-visual.md) de la SPEC 01.

**No incluye**

- Cobro en línea, pasarelas, recibos, comprobantes, cuentas bancarias o datos de tarjetas.
- Precio del pedido, saldo, cotizaciones, facturas, devoluciones de dinero o estados como **Pagado**.
- Agenda de confección, verificación de disponibilidad, recordatorios o mensajes a la clienta. Confirmar una fecha en el panel no envía una notificación.
- Roles nuevos, moneda distinta de COP ni fracciones de peso. No se exige un anticipo para confirmar una fecha ni una fecha confirmada para registrar un anticipo.

## Modelo de datos

| Entidad | Campos y reglas |
| --- | --- |
| `Order` existente | Añade `confirmedDate`: `null` o fecha de calendario `YYYY-MM-DD`. La migración deja `null` en todos los pedidos existentes, sin copiar `requestedDate`. Confirmar, cambiar o retirar la fecha usa el control de versión del pedido y no cambia el ID ni `createdAt`. |
| `OrderAdvance` | `id` generado por la API, `orderId`, `amountCop` entero positivo, `paidDate` de calendario, `method` (`cash`, `bank_transfer`, `digital_wallet`, `other`) y `createdAt` del servidor. No se editan estos datos después de guardarlos. |
| Anulación de `OrderAdvance` | `voidedAt`, `voidedByStaffId` y `voidReason` nulos en un registro activo. La API guarda los tres juntos al anular; el identificador de quien anula se obtiene de la sesión y el motivo no puede estar en blanco. No se borra el registro ni se permite anularlo dos veces. |

- En Oracle, `orders.confirmed_date` sigue la representación de la fecha solicitada, como texto ISO sin hora. `order_advances` se relaciona con `orders` y `voided_by_staff_id` con `staff_accounts`. La API valida que tanto la fecha confirmada como la fecha de pago sean días de calendario válidos.
- `totalReceivedCop` se calcula a partir de anticipos activos, no se guarda como un campo adicional. Un pedido sin anticipos activos devuelve cero.
- El historial se ordena por `paidDate` descendente. Para el mismo día, se ordena por `createdAt` descendente y, si coincide, por `id` descendente para mantener un orden estable.
- El orden del listado de pedidos sigue siendo por fecha de creación. Los anticipos no modifican la confirmación, las prendas ni la versión del formulario de pedido. La confirmación y la edición general no se sobrescriben entre sí.

## Plan de implementación

1. **Persistencia aditiva.** Añadir `apps/api/migrations/004_order_confirmation_and_advances.sql` para `orders.confirmed_date` y `order_advances`. Verificar en Oracle que los pedidos previos mantienen la fecha solicitada y siguen accesibles sin fecha confirmada ni anticipos.
2. **Confirmación en la API.** Ampliar el módulo `apps/api/src/modules/orders/` con `application/set-confirmed-date.use-case.ts`, `PATCH /orders/:id/confirmed-date` y el campo `confirmedDate` en el listado y el detalle. La petición envía `confirmedDate` (o `null` para retirar) y `version`. Probar la validación de hoy en Colombia y el `409` ante una versión obsoleta.
3. **Consulta y registro de anticipos en la API.** Añadir `domain/order-advance.ts`, `application/list-order-advances.use-case.ts`, `application/record-order-advance.use-case.ts` e `infrastructure/oracle-order-advance.repository.ts` al módulo de pedidos. Exponer `GET /orders/:id/advances` para obtener registros y total, y `POST /orders/:id/advances` para registrar un pago ya recibido. Probar montos, medios, fechas y suma contra Oracle.
4. **Anulación en la API.** Añadir `application/void-order-advance.use-case.ts` y `POST /orders/:id/advances/:advanceId/void`. Actualizar el registro solo si pertenece al pedido y sigue activo. Probar que se conserva el original, se identifica a quien lo anuló y no se puede descontar dos veces.
5. **Confirmación en la web.** Añadir `apps/web/src/features/orders/order-confirmation.tsx` al detalle y ampliar `recent-orders.tsx` con la fecha confirmada. Mostrar la fecha solicitada con su propia etiqueta y no copiarla al campo de confirmación. Ante un `409`, conservar la fecha elegida (o la intención de retirarla). Al consultar la versión actual, mostrar ambas fechas por separado sin reemplazar el borrador ni reintentar el guardado. Para guardar, el equipo debe revisar la versión actual, decidir qué fecha dejar y volver a confirmar.
6. **Anticipos en la web.** Añadir `apps/web/src/features/orders/order-advances.tsx` al detalle. Mostrar historial y total, con acciones de registro y de anulación con motivo. Usar el servidor web para llamar a la API y conservar el formulario si el guardado falla. Verificar el recorrido completo con datos ficticios y a 360 px.

## Criterios de aceptación

- [ ] Tras aplicar la migración, un pedido existente con fecha solicitada conserva ese valor y aparece **Sin confirmar**, con total recibido de `0 COP`.
- [ ] Un pedido sin anticipo puede confirmar, cambiar y retirar su fecha de entrega sin modificar la fecha solicitada. Se rechazan fechas confirmadas anteriores a hoy y fechas inexistentes.
- [ ] Al abrir un pedido con fecha solicitada y sin fecha confirmada, la solicitada se lee junto al campo vacío de confirmación.
- [ ] Una edición con versión obsoleta recibe `409`. No sobrescribe la fecha confirmada ni otros cambios del pedido.
- [ ] Tras un conflicto, consultar la fecha confirmada actual no borra la selección pendiente ni guarda nada. Un nuevo guardado solo ocurre por una acción explícita tras revisar la versión actual.
- [ ] Se pueden registrar anticipos sin fecha de entrega confirmada. Se aceptan los cuatro medios acordados y se rechazan monto cero, negativo o decimal, medio desconocido y fecha de pago futura.
- [ ] Al registrar `100 000 COP` y `50 000 COP`, el total muestra `150 000 COP`. Al anular el segundo con un motivo, el total pasa a `100 000 COP` y el registro de `50 000 COP` sigue visible con motivo, cuenta y fecha de anulación. Un segundo intento de anularlo no altera el total.
- [ ] Un anticipo de fecha anterior registrado después se muestra debajo del pago más reciente. Anularlo no cambia su posición.
- [ ] Al recargar y reiniciar la API con Oracle activo, se conservan la confirmación y los anticipos, incluidas las anulaciones. Las fechas de calendario no cambian de día.
- [ ] El listado conserva el orden descendente y muestra la fecha confirmada o **Sin confirmar**. Ni la respuesta del listado ni su página exponen montos, teléfono o correo.
- [ ] Sin sesión válida se rechaza consultar o cambiar confirmaciones y anticipos, tanto desde el panel como directamente desde la API.
- [ ] El flujo funciona a 360 px sin desplazamiento horizontal. Se puede recorrer por teclado, los controles tienen etiquetas visibles y los errores se explican con texto. Pasan las pruebas y el build de API y el lint y build de la web.

## Decisiones tomadas y descartadas

- **Flujos independientes.** Una fecha confirmada representa un compromiso operativo. Un anticipo representa dinero ya recibido. Ninguno cambia automáticamente al registrar el otro.
- **Confirmación explícita.** No se sugiere automáticamente la fecha solicitada. Ante un conflicto, se conserva la selección para compararla con la actual antes de decidir.
- **Historial de abonos, no campo editable único.** Cada pago se registra por separado. Anular corrige el registro y no equivale a devolver dinero.
- **Fecha efectiva antes que fecha de registro.** El historial refleja cuándo entró el dinero, aunque el equipo lo cargue más tarde.
- **COP enteros y registro manual.** Solo se captura información suficiente para reconocer el pago y sumar lo recibido. Sin precio pactado no se puede calcular saldo ni inferir que un pedido está pagado.
- **Detalle para importes, listado para fecha.** Se puede consultar el compromiso de entrega sin mostrar datos financieros en la lista general.

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Confundir fecha solicitada, entrega confirmada y fecha real del pago | Etiquetas distintas, acciones explícitas y validación con la fecha de Colombia. |
| Perder cambios de otra persona o descontar un anticipo dos veces | Actualización condicional por versión al confirmar y anulación condicional de registros activos. |
| Interpretar la anulación como un reembolso o el total como estado de pago | Mostrar **Anular registro** y **Total recibido**, conservar el historial y no inferir saldo ni estado pagado. |
| Exponer datos financieros de forma innecesaria | Mostrar montos solo en el detalle protegido. No capturar datos bancarios ni imprimir montos, contactos o sesiones en logs de diagnóstico. |

## Qué no se hará en esta spec

No se cobran pagos, no se hacen devoluciones ni se calcula saldo. Tampoco se incluyen agenda, confección, cotizaciones, mensajes a la clienta ni integraciones de pago.
