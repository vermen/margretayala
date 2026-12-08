# SPEC 01 — Registro manual de pedidos

> **Estado:** Approved
>
> **Depende de:** Ninguna spec previa
>
> **Fecha:** 2026-12-07
>
> **Objetivo:** Permitir que el equipo registre, consulte y corrija pedidos de confección sin confundir la fecha solicitada con un compromiso de entrega.

## Alcance

**Incluye**

- Panel interno con inicio y cierre de sesión. Cuentas individuales provisionadas fuera del panel. Las cuentas activas comparten el mismo acceso a los pedidos.
- Formulario **Nuevo pedido**: nombre de la clienta, al menos un medio de contacto (teléfono o correo), canal de origen y una o más líneas de prendas. Cada línea tiene descripción y cantidad entera positiva.
- Fecha solicitada opcional, única para todo el pedido. Se admiten fechas pasadas para registrar pedidos históricos. Si falta, mostrar **Sin fecha solicitada**; si existe, mostrarla como **Fecha solicitada (no confirmada)**.
- Canales: **WhatsApp**, **Presencial**, **Instagram**, **Llamada** y **Otro**. Todos usan el mismo formulario; el equipo transcribe el pedido manualmente.
- Lista de pedidos recientes, del más nuevo al más antiguo, con acceso al detalle por identificador. La lista no muestra teléfono ni correo.
- Edición básica desde el detalle: corregir nombre, contacto, canal, fecha solicitada y líneas de prendas sin cambiar el identificador. Si otro usuario guardó antes, avisar y no sobrescribir.
- Persistencia en Oracle mediante la API. Desarrollo y verificación con Oracle local y datos ficticios.
- [Guía visual obligatoria](../apps/web/references/guia-visual.md) para inicio de sesión, navegación, lista, detalle y formularios.

**No incluye**

- Integración con WhatsApp, Instagram o telefonía: no se importan chats ni se envían mensajes.
- Confirmar fechas, gestionar agenda o confección, anticipos, pagos, cotizaciones, medidas ni inventario.
- Directorio independiente de clientas, cancelación o eliminación de pedidos, historial de ediciones, registro público, gestión de cuentas desde la web, roles diferenciados ni recuperación de contraseña desde la web.
- Dashboard, tienda, carrito, galería ni despliegue comercial.

## Modelo de datos

| Entidad | Campos y reglas |
| --- | --- |
| `Order` | `id` generado por la API e inmutable; `customerName` obligatorio; `customerPhone` y `customerEmail` opcionales por separado, al menos uno presente; `source` obligatorio (`whatsapp`, `in_person`, `instagram`, `phone_call`, `other`); `requestedDate` nulo o fecha de calendario válida `YYYY-MM-DD`; `createdAt` y `updatedAt` asignados por el servidor; `version` inicial 1, aumenta con cada edición aceptada. |
| `OrderItem` | `orderId`, `position` para conservar el orden de captura, `description` obligatoria y `quantity` entera positiva. Cada pedido conserva al menos una línea. |
| `StaffAccount` | `id`, `email` único, `passwordHash`, `isActive`. Alta fuera del panel. No guardar contraseñas en texto plano. |
| `StaffSession` | `tokenHash`, `staffAccountId`, `expiresAt`. El navegador recibe el identificador de sesión en una cookie HTTP-only; cerrar sesión invalida la sesión del lado servidor. Una sesión vencida o de una cuenta desactivada no concede acceso. |

- La fecha solicitada es una fecha de calendario, no una hora ni una fecha de entrega confirmada. Esta spec no introduce `confirmedDate`, estado de pago ni estado de confección.
- El servidor valida los datos independientemente del formulario. Los campos de texto obligatorios rechazan valores que solo contengan espacios.
- Cabecera y líneas se guardan en una sola transacción. Al editar, la API compara `version` con la versión vigente dentro de la transacción. Si no coincide, rechaza el cambio completo y la interfaz conserva el formulario para revisar el conflicto.
- Los datos de la clienta pertenecen al pedido; no se reutilizan ni se fusionan con otros pedidos automáticamente.

## Plan de implementación

Los pasos mantienen la portada pública actual. El dominio y los casos de uso de pedidos no dependen del framework ni de Oracle; solo la API accede a la base.

1. **Base ejecutable.** Crear `apps/api/package.json`, su archivo de bloqueo, `apps/api/src/main.ts`, `apps/api/src/app.module.ts` y el comprobador de salud. Añadir `compose.yaml` y `apps/api/README.md` para levantar Oracle local y configurar el entorno sin versionar secretos. Verificar que la API levanta y que la portada sigue funcionando.
2. **Cuentas y sesiones.** Añadir `apps/api/src/modules/auth/` y `apps/api/migrations/001_staff_accounts_and_sessions.sql`. Definir el procedimiento documentado de alta fuera del panel e incorporar inicio, cierre y verificación de sesión. Verificar apertura y revocación con una cuenta ficticia.
3. **Acceso web.** Crear `apps/web/src/app/operacion/acceso/page.tsx` y `apps/web/src/app/operacion/(panel)/layout.tsx`. Integrar inicio y cierre de sesión con la API. Verificar que no se entra al panel sin sesión y que `/` sigue siendo pública.
4. **Registro persistente.** Añadir `apps/api/migrations/002_orders_and_items.sql` y `apps/api/src/modules/orders/`. Implementar primero creación y lectura autorizadas con persistencia transaccional. Verificar validación de campos y guardado conjunto de cabecera y líneas en Oracle.
5. **Alta y detalle.** Crear `apps/web/src/app/operacion/(panel)/pedidos/nuevo/page.tsx`, `apps/web/src/app/operacion/(panel)/pedidos/[orderId]/page.tsx` y los componentes de captura en `apps/web/src/features/orders/`. Abrir el detalle al guardar; ante un error, conservar los datos ingresados. Verificar el recorrido completo con un pedido de WhatsApp.
6. **Lista de pedidos.** Añadir consulta protegida de pedidos recientes y `apps/web/src/app/operacion/(panel)/pedidos/page.tsx`. Mostrar estados de carga, lista vacía y error sin exponer datos de contacto. Verificar orden descendente y acceso al detalle.
7. **Edición con control de versión.** Ampliar `apps/api/src/modules/orders/` con la actualización protegida. Verificar con Oracle local que dos guardados con la misma versión no pueden sobrescribirse entre sí ni dejar líneas parciales.
8. **Corrección desde el panel.** Crear `apps/web/src/app/operacion/(panel)/pedidos/[orderId]/editar/page.tsx` reutilizando el formulario. Mostrar el conflicto con una opción explícita para cargar la versión actual, sin descartar los cambios automáticamente. Completar el recorrido E2E de acceso, alta, consulta y edición.

Las pruebas unitarias cubren reglas del modelo; las de integración, persistencia y concurrencia en Oracle; y las E2E, los recorridos críticos del usuario.

## Criterios de aceptación

- [ ] Una cuenta interna activa puede iniciar sesión y cerrar sesión. Una sesión ausente, vencida o revocada no permite leer ni modificar pedidos, ni desde el panel ni llamando directamente a la API.
- [ ] Con nombre, teléfono o correo, canal **WhatsApp** y dos líneas, se crea un pedido, se abre su detalle y se recuperan los mismos datos después de recargar y reiniciar la API con Oracle activo.
- [ ] El formulario permite elegir los cinco canales definidos y conserva el seleccionado. Registrar un pedido de WhatsApp no lee conversaciones ni envía mensajes.
- [ ] Un pedido sin fecha muestra **Sin fecha solicitada**. Una fecha pasada de calendario válida se guarda y se muestra como **solicitada (no confirmada)**, sin cambiar de día.
- [ ] Sin nombre, sin ambos medios de contacto, sin canal, sin líneas, con una descripción vacía, una cantidad no entera positiva o una fecha inválida, la API rechaza el guardado. El formulario identifica el error y conserva lo ingresado.
- [ ] Si falla el guardado en Oracle, no queda un pedido parcial, no se muestra éxito y el formulario conserva los datos.
- [ ] La lista muestra primero los pedidos más recientes, no expone el contacto y permite abrir el detalle por identificador.
- [ ] Se pueden corregir los datos y las líneas desde el detalle. El identificador y la fecha de creación no cambian; al volver a abrir el pedido se ven los datos corregidos.
- [ ] Si se abren dos ediciones del mismo pedido y se guarda la primera, la segunda recibe un aviso de conflicto, conserva lo ingresado y no sobrescribe la primera en Oracle.
- [ ] A 360 px de ancho se puede navegar y completar el formulario sin desplazamiento horizontal de la página. Todos los campos tienen etiquetas visibles, el foco se distingue por teclado y los errores no dependen solo del color.
- [ ] `npm run lint` y `npm run build` pasan en `apps/web`, y el recorrido de pedidos pasa en el entorno local descrito en `apps/api/README.md`.

## Decisiones tomadas y descartadas

- **Registro manual, no integración.** Los canales identifican cómo llegó el pedido; no crean flujos separados.
- **Fecha opcional por pedido.** Permite capturar pedidos sin calendario definido o cargarlos retrospectivamente. Si se requieren fechas distintas, se registran pedidos separados.
- **Líneas con cantidad, no nota global.** Se distinguen varias prendas sin introducir precios, medidas ni catálogo.
- **Datos de clienta en el pedido, no ficha reutilizable.** Mantiene pequeño el primer módulo y evita inventar reglas de deduplicación.
- **API y Oracle desde el inicio, no almacenamiento del navegador.** El equipo necesita recuperar los mismos pedidos desde distintas sesiones.
- **Cuentas internas individuales, no acceso público ni cuenta compartida.** El panel guarda datos de contacto y necesita control de acceso.
- **Edición con aviso de conflicto, no último guardado silencioso.** Evita perder cambios de otra persona.

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Exposición de datos de contacto en desarrollo o diagnóstico | Usar datos ficticios localmente. Proteger rutas y API. No registrar contactos, contraseñas ni sesiones en logs. No versionar secretos. |
| Datos parciales o pérdida de una corrección | Guardado transaccional y verificación de versión en Oracle. |
| Interpretar una fecha solicitada como entrega pactada | Etiqueta explícita y ausencia de acciones o campos de confirmación en la interfaz. |

## Qué no se hará en esta spec

No se automatizan canales ni se confirman fechas. No se incluyen pagos, cotizaciones, medidas, inventario, directorio de clientas, cancelaciones, administración web de cuentas, tienda, carrito, galería, dashboard ni despliegue comercial.
