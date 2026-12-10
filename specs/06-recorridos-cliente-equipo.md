# SPEC 06 — Recorridos de cliente y equipo

Referencia: [guía visual de Margret Ayala](../apps/web/references/guia-visual.md).

- **Cliente:** solicita desde la tienda sin cuenta. En el enlace privado ve el precio y puede aceptar; solo después puede enviar un comprobante si está habilitado. El envío no confirma el pago.
- **Equipo:** entra con sesión a **Pedidos**. Allí encuentra solicitudes sin cotizar, cotizaciones sin pedido asociado y pedidos registrados. Un caso vinculado no se muestra también como solicitud nueva. Los directorios siguen accesibles como consultas, no como pasos obligatorios.
- Una solicitud sin cotización ofrece **Poner precio**. Si existe una cotización, solo se abre al comprobar que está vinculada al mismo pedido o solicitud. Si el listado no incluye los vínculos, se consultan los detalles; si tampoco se pueden verificar allí, no se abre otro caso. Una cotización aceptada enlaza al pedido.
- El pedido destaca el siguiente paso, agrupa comprobantes y dinero recibido bajo **Pagos** y muestra formularios bajo demanda. Confirmar fecha no equivale a registrar la entrega física ni notifica al cliente.
- En **Pedidos registrados**, una ficha agrupa sus pedidos recientes sin fusionar transacciones. Los pedidos sin ficha se mantienen separados y no se agrupan por nombre.
- **Por atender** y **Registrados** son vistas alternas de Pedidos. La URL conserva la vista activa; solo se consulta la lista seleccionada. La paginación de cada vista queda para un paso independiente.
- Al revisar un comprobante, se distingue entre registrar dinero ya recibido (aumenta el total) y adjuntarlo al mismo abono ya registrado (no modifica el total).
- No se crean cuentas de clientes, roles nuevos, notificaciones ni cobros automáticos. La sesión del equipo y los permisos de los enlaces privados no cambian.

**Verificación:** recorrer una solicitud ficticia hasta la aceptación, confirmar la fecha y verificar un abono; comprobar que el cliente no ve acciones internas, el pedido aparece una sola vez, el comprobante pendiente no suma y ambas vistas son operables a 360 px.
