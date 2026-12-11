# SPEC 10 — Zona privada de la clienta

> **Referencia visual:** [Guía de Margret Ayala](../apps/web/references/guia-visual.md).
> **Depende de:** [cotizaciones](04-solicitudes-cotizaciones-medidas.md), [comprobantes](05-comprobantes-de-abono.md) y [cuentas](08-cuentas-roles-perfiles.md).

## Alcance

- **Mis pedidos** muestra únicamente pedidos de la ficha autenticada. Lee la descripción y el precio de la publicación aceptada, nunca del borrador ni de una publicación sin aceptar. Muestra prendas, fecha acordada, abonos confirmados y saldo cuando hay precio.
- Con recepción abierta se muestran las instrucciones de Nequi configuradas y el formulario para reportar abonos con foto o PDF. Se reutilizan la validación, normalización y deduplicación del enlace privado. Tras el envío se refresca el historial, que distingue comprobantes pendientes, confirmados y rechazados de los abonos confirmados.
- El enlace sigue funcionando como respaldo y para aceptar cotizaciones; el portal no expone su token ni requiere volver al enlace. No se exponen archivos de evidencia, notas internas ni datos de auditoría en el portal.
- En **Mis datos** se puede editar nombre y WhatsApp (versión obligatoria) y cambiar la contraseña con la actual. Se conserva la sesión actual y se invalidan las demás. No se pueden modificar correo, medidas verificadas, precios, fechas ni abonos confirmados.
- Portada con la vitrina del atelier, tarjetas claras y progreso de abonos. A 360 px el monograma queda centrado y **Cerrar sesión** a la derecha, sin desbordamiento. Los estados usan texto y se respeta el foco visible y el movimiento reducido.
- **Cotizar** ofrece solo **Mujer** y **Hombre**; se mantiene la compatibilidad con solicitudes históricas sin perfil.

## Implementación y verificación

- La web actúa como BFF: lee la cookie de cliente en servidor y llama a la API sin caché. La API comprueba sesión, propiedad y recepción al guardar; el historial no incluye información de revisión interna.
- El origen persistido del comprobante sigue siendo `client_link`. No se requieren migraciones ni servicios pagos y no se toca Oracle local.
- Probar con PostgreSQL aislado y datos ficticios: sesión vencida, pedido ajeno, evidencia deduplicada, recepción cerrada, actualización del historial, WhatsApp duplicado, conflicto de versión y revocación de las otras sesiones.
- Verificar compilación, pruebas de API, lint web y vista móvil.

La vista previa con datos ficticios se comprobó a 360 px: monograma centrado, cierre de sesión a la derecha y sin desbordamiento horizontal. Se verificaron también las dos opciones de Cotizar.
